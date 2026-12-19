-- CampusConnect backend upgrade
-- Run AFTER supabase/schema.sql. Safe to re-run.
--
-- What this does
--   1. Helper functions (is_admin, is_club_admin) used by RLS
--   2. New tables: votes (replaces idea_votes + upvoter_ids arrays), event_rsvps, club_applications
--   3. Profile auto-creation on sign-up, role-escalation guard, hidden e-mail column
--   4. Notification triggers (the only writers of notifications)
--   5. Tighter RLS + integrity triggers (idea status, project capacity, application updates)
--   6. Length limits, trigram search indexes, search_posts() RPC
--   7. Storage buckets + policies, realtime for notifications

create extension if not exists pg_trgm;

-- ---------------------------------------------------------------------------
-- 1. Helper functions
-- ---------------------------------------------------------------------------
create or replace function public.is_admin()
returns boolean language sql stable security definer set search_path = public as $$
  select exists (select 1 from public.profiles p where p.id = auth.uid() and p.role = 'admin');
$$;

create or replace function public.is_club_admin(p_club_id uuid)
returns boolean language sql stable security definer set search_path = public as $$
  select p_club_id is not null and (
    public.is_admin() or exists (
      select 1 from public.club_members cm
      where cm.club_id = p_club_id and cm.user_id = auth.uid() and cm.is_core_team
    )
  );
$$;

create or replace function public.touch_updated_at()
returns trigger language plpgsql as $$
begin
  new.updated_at := now();
  return new;
end $$;

-- ---------------------------------------------------------------------------
-- 2. New tables
-- ---------------------------------------------------------------------------
create table if not exists public.votes (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles(id) on delete cascade,
  target_type text not null check (target_type in ('idea', 'project', 'experience', 'discussion', 'comment')),
  target_id uuid not null,
  created_at timestamptz not null default now(),
  unique (user_id, target_type, target_id)
);
create index if not exists idx_votes_target on public.votes (target_type, target_id);

create table if not exists public.event_rsvps (
  id uuid primary key default gen_random_uuid(),
  event_id uuid not null references public.events(id) on delete cascade,
  user_id uuid not null references public.profiles(id) on delete cascade,
  created_at timestamptz not null default now(),
  unique (event_id, user_id)
);

create table if not exists public.club_applications (
  id uuid primary key default gen_random_uuid(),
  club_id uuid not null references public.clubs(id) on delete cascade,
  student_id uuid not null references public.profiles(id) on delete cascade,
  student_name text not null,
  student_roll_id text not null,
  email text not null,
  department text not null,
  academic_year text not null,
  motivation text not null,
  skills_to_contribute text not null,
  interests text not null,
  previous_experience text,
  additional_info text,
  status text not null default 'Pending Review' check (status in (
    'Pending Review', 'Shortlisted', 'Interview Scheduled', 'Interview Completed',
    'Selected', 'Rejected', 'Waitlisted'
  )),
  interview jsonb,
  final_outcome text check (final_outcome in ('Selected', 'Rejected', 'Waitlisted')),
  result_published boolean not null default false,
  membership_confirmed boolean not null default false,
  membership_declined boolean not null default false,
  admin_remarks text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create unique index if not exists uq_club_applications_active
  on public.club_applications (club_id, student_id) where status <> 'Rejected';
create index if not exists idx_club_applications_club on public.club_applications (club_id, status);

-- Migrate old vote storage into public.votes, then drop it.
do $$
begin
  if to_regclass('public.idea_votes') is not null then
    insert into public.votes (user_id, target_type, target_id, created_at)
      select user_id, 'idea', idea_id, created_at from public.idea_votes
      on conflict do nothing;
    drop table public.idea_votes;
  end if;

  if exists (select 1 from information_schema.columns
             where table_schema = 'public' and table_name = 'event_experiences' and column_name = 'upvoter_ids') then
    insert into public.votes (user_id, target_type, target_id)
      select u.uid, 'experience', e.id
      from public.event_experiences e
      cross join lateral unnest(e.upvoter_ids) as u(uid)
      where exists (select 1 from public.profiles p where p.id = u.uid)
      on conflict do nothing;
    alter table public.event_experiences drop column upvoter_ids;
  end if;

  if exists (select 1 from information_schema.columns
             where table_schema = 'public' and table_name = 'discussions' and column_name = 'upvoter_ids') then
    insert into public.votes (user_id, target_type, target_id)
      select u.uid, 'discussion', d.id
      from public.discussions d
      cross join lateral unnest(d.upvoter_ids) as u(uid)
      where exists (select 1 from public.profiles p where p.id = u.uid)
      on conflict do nothing;
    alter table public.discussions drop column upvoter_ids;
  end if;

  if exists (select 1 from information_schema.columns
             where table_schema = 'public' and table_name = 'comments' and column_name = 'upvoter_ids') then
    insert into public.votes (user_id, target_type, target_id)
      select u.uid, 'comment', c.id
      from public.comments c
      cross join lateral unnest(c.upvoter_ids) as u(uid)
      where exists (select 1 from public.profiles p where p.id = u.uid)
      on conflict do nothing;
    alter table public.comments drop column upvoter_ids;
  end if;
end $$;

-- ---------------------------------------------------------------------------
-- 3. Profiles: auto-create, role guard, hidden e-mail
-- ---------------------------------------------------------------------------
create or replace function public.handle_new_user()
returns trigger language plpgsql security definer set search_path = public as $$
begin
  insert into public.profiles (id, email, full_name, department, academic_year)
  values (
    new.id,
    new.email,
    coalesce(nullif(new.raw_user_meta_data ->> 'full_name', ''), split_part(new.email, '@', 1)),
    coalesce(nullif(new.raw_user_meta_data ->> 'department', ''), 'Computer Science & Engineering'),
    coalesce(nullif(new.raw_user_meta_data ->> 'academic_year', ''), '3rd Year')
  )
  on conflict (id) do nothing;
  return new;
end $$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- Backfill profiles for accounts created before this trigger existed.
insert into public.profiles (id, email, full_name)
  select u.id, u.email, coalesce(nullif(u.raw_user_meta_data ->> 'full_name', ''), split_part(u.email, '@', 1))
  from auth.users u
  where not exists (select 1 from public.profiles p where p.id = u.id)
  on conflict do nothing;

create or replace function public.guard_profile_role()
returns trigger language plpgsql security definer set search_path = public as $$
begin
  -- Service-level calls (no JWT) and admins may set any role.
  if auth.uid() is null or public.is_admin() then
    return new;
  end if;
  if tg_op = 'INSERT' then
    new.role := 'student';
  elsif new.role is distinct from old.role then
    raise exception 'Only an admin can change a role';
  end if;
  return new;
end $$;

drop trigger if exists trg_guard_profile_role on public.profiles;
create trigger trg_guard_profile_role
  before insert or update on public.profiles
  for each row execute function public.guard_profile_role();

-- E-mail addresses are private: everyone can read the other profile columns.
revoke select on public.profiles from anon, authenticated;
grant select (id, full_name, avatar_url, department, academic_year, bio, skills, interests, role, created_at, updated_at)
  on public.profiles to anon, authenticated;

-- ---------------------------------------------------------------------------
-- 4. Notifications (written only by triggers)
-- ---------------------------------------------------------------------------
create or replace function public.push_notification(
  p_user uuid, p_title text, p_message text, p_link text, p_type text
) returns void language plpgsql security definer set search_path = public as $$
begin
  if p_user is null or p_user = auth.uid() then
    return;
  end if;
  insert into public.notifications (user_id, title, message, link, type)
  values (p_user, p_title, p_message, p_link, p_type);
end $$;
revoke all on function public.push_notification(uuid, text, text, text, text) from public, anon, authenticated;

create or replace function public.target_info(p_type text, p_id uuid)
returns table (t_author uuid, t_title text, t_path text)
language plpgsql stable security definer set search_path = public as $$
begin
  if p_type = 'idea' then
    return query select i.author_id, i.title, '/ideas/' || i.id::text from public.ideas i where i.id = p_id;
  elsif p_type = 'project' then
    return query select p.owner_id, p.title, '/projects/' || p.id::text from public.projects p where p.id = p_id;
  elsif p_type = 'experience' then
    return query select e.author_id, e.title, '/experiences/' || e.id::text from public.event_experiences e where e.id = p_id;
  elsif p_type = 'discussion' then
    return query select d.author_id, d.title, '/discussions/' || d.id::text from public.discussions d where d.id = p_id;
  elsif p_type = 'comment' then
    return query select c.author_id, left(c.body, 60), null::text from public.comments c where c.id = p_id;
  end if;
end $$;
revoke all on function public.target_info(text, uuid) from public, anon, authenticated;

-- Polymorphic targets have no foreign key, so validate them here.
create or replace function public.ensure_target_exists()
returns trigger language plpgsql security definer set search_path = public as $$
begin
  if not exists (select 1 from public.target_info(new.target_type, new.target_id)) then
    raise exception 'Target % % does not exist', new.target_type, new.target_id;
  end if;
  return new;
end $$;

drop trigger if exists trg_votes_target on public.votes;
create trigger trg_votes_target before insert on public.votes
  for each row execute function public.ensure_target_exists();

drop trigger if exists trg_bookmarks_target on public.bookmarks;
create trigger trg_bookmarks_target before insert on public.bookmarks
  for each row execute function public.ensure_target_exists();

create or replace function public.validate_comment()
returns trigger language plpgsql security definer set search_path = public as $$
declare parent_row public.comments;
begin
  if not exists (select 1 from public.target_info(new.target_type, new.target_id)) then
    raise exception 'Target % % does not exist', new.target_type, new.target_id;
  end if;
  if new.parent_id is not null then
    select * into parent_row from public.comments where id = new.parent_id;
    if not found or parent_row.target_type <> new.target_type or parent_row.target_id <> new.target_id then
      raise exception 'Parent comment belongs to a different post';
    end if;
  end if;
  return new;
end $$;

drop trigger if exists trg_comments_validate on public.comments;
create trigger trg_comments_validate before insert on public.comments
  for each row execute function public.validate_comment();

create or replace function public.notify_on_vote()
returns trigger language plpgsql security definer set search_path = public as $$
declare info record;
begin
  if new.target_type = 'comment' then return new; end if;
  select * into info from public.target_info(new.target_type, new.target_id);
  perform public.push_notification(info.t_author, 'New upvote', 'Someone upvoted "' || info.t_title || '".', info.t_path, 'vote');
  return new;
end $$;

drop trigger if exists trg_notify_vote on public.votes;
create trigger trg_notify_vote after insert on public.votes
  for each row execute function public.notify_on_vote();

create or replace function public.notify_on_comment()
returns trigger language plpgsql security definer set search_path = public as $$
declare info record; parent_author uuid;
begin
  select * into info from public.target_info(new.target_type, new.target_id);
  perform public.push_notification(info.t_author, 'New comment', 'Someone commented on "' || info.t_title || '".', info.t_path, 'comment');
  if new.parent_id is not null then
    select author_id into parent_author from public.comments where id = new.parent_id;
    if parent_author is distinct from info.t_author then
      perform public.push_notification(parent_author, 'New reply', 'Someone replied to your comment on "' || info.t_title || '".', info.t_path, 'comment');
    end if;
  end if;
  return new;
end $$;

drop trigger if exists trg_notify_comment on public.comments;
create trigger trg_notify_comment after insert on public.comments
  for each row execute function public.notify_on_comment();

create or replace function public.notify_on_join_request()
returns trigger language plpgsql security definer set search_path = public as $$
declare proj record;
begin
  select id, owner_id, title into proj from public.projects where id = new.project_id;
  if tg_op = 'INSERT' then
    perform public.push_notification(proj.owner_id, 'New join request',
      'Someone wants to join "' || proj.title || '" as ' || new.desired_role || '.', '/projects/' || proj.id::text, 'project_request');
  elsif new.status is distinct from old.status then
    perform public.push_notification(new.applicant_id, 'Project request ' || lower(new.status),
      'Your request to join "' || proj.title || '" as ' || new.desired_role || ' was ' || lower(new.status) || '.',
      '/projects/' || proj.id::text, 'project_decision');
  end if;
  return new;
end $$;

drop trigger if exists trg_notify_join_request on public.project_join_requests;
create trigger trg_notify_join_request after insert or update on public.project_join_requests
  for each row execute function public.notify_on_join_request();

create or replace function public.notify_on_idea_status()
returns trigger language plpgsql security definer set search_path = public as $$
begin
  perform public.push_notification(new.author_id, 'Idea status updated',
    'Your idea "' || new.title || '" moved to ' || new.status || '.', '/ideas/' || new.id::text, 'status_update');
  return new;
end $$;

drop trigger if exists trg_notify_idea_status on public.ideas;
create trigger trg_notify_idea_status after update of status on public.ideas
  for each row when (new.status is distinct from old.status)
  execute function public.notify_on_idea_status();

create or replace function public.notify_on_club_application()
returns trigger language plpgsql security definer set search_path = public as $$
declare club_name text;
begin
  select name into club_name from public.clubs where id = new.club_id;
  if new.status is distinct from old.status or new.result_published is distinct from old.result_published then
    perform public.push_notification(new.student_id, 'Club application update',
      'Your application to ' || coalesce(club_name, 'the club') || ' is now: ' ||
      case when new.result_published and new.final_outcome is not null then new.final_outcome else new.status end || '.',
      '/clubs/' || new.club_id::text, 'club');
  end if;
  return new;
end $$;

drop trigger if exists trg_notify_club_application on public.club_applications;
create trigger trg_notify_club_application after update on public.club_applications
  for each row execute function public.notify_on_club_application();

-- ---------------------------------------------------------------------------
-- 5. Integrity triggers
-- ---------------------------------------------------------------------------
-- Only club leads / admins may change an idea's status.
create or replace function public.guard_idea_status()
returns trigger language plpgsql security definer set search_path = public as $$
begin
  if new.status is distinct from old.status and auth.uid() is not null and not public.is_club_admin(old.club_id) then
    raise exception 'Only club leads or admins can change an idea status';
  end if;
  return new;
end $$;

drop trigger if exists trg_guard_idea_status on public.ideas;
create trigger trg_guard_idea_status before update on public.ideas
  for each row execute function public.guard_idea_status();

-- A project cannot take more members than its team size.
create or replace function public.guard_project_capacity()
returns trigger language plpgsql security definer set search_path = public as $$
declare cap int; cur int;
begin
  select team_size into cap from public.projects where id = new.project_id;
  select count(*) into cur from public.project_members where project_id = new.project_id;
  if cur >= cap then
    raise exception 'Project team is full';
  end if;
  return new;
end $$;

drop trigger if exists trg_guard_project_capacity on public.project_members;
create trigger trg_guard_project_capacity before insert on public.project_members
  for each row execute function public.guard_project_capacity();

-- Students may only answer an offer; club admins manage everything else.
create or replace function public.guard_club_application_update()
returns trigger language plpgsql security definer set search_path = public as $$
begin
  if auth.uid() is null or public.is_club_admin(old.club_id) then
    return new;
  end if;
  if old.student_id <> auth.uid() then
    raise exception 'Not allowed';
  end if;
  if (to_jsonb(new) - 'membership_confirmed' - 'membership_declined' - 'updated_at')
     is distinct from (to_jsonb(old) - 'membership_confirmed' - 'membership_declined' - 'updated_at') then
    raise exception 'Students may only respond to an offer';
  end if;
  if not (old.result_published and old.final_outcome = 'Selected') then
    raise exception 'There is no published offer to respond to';
  end if;
  return new;
end $$;

drop trigger if exists trg_guard_club_application on public.club_applications;
create trigger trg_guard_club_application before update on public.club_applications
  for each row execute function public.guard_club_application_update();

-- Votes, comments and bookmarks point at posts without a foreign key, so clean them up on delete.
create or replace function public.cleanup_target()
returns trigger language plpgsql security definer set search_path = public as $$
begin
  delete from public.votes where target_type = tg_argv[0] and target_id = old.id;
  delete from public.bookmarks where target_type = tg_argv[0] and target_id = old.id;
  delete from public.comments where target_type = tg_argv[0] and target_id = old.id;
  return old;
end $$;

drop trigger if exists trg_cleanup_idea on public.ideas;
create trigger trg_cleanup_idea after delete on public.ideas
  for each row execute function public.cleanup_target('idea');
drop trigger if exists trg_cleanup_project on public.projects;
create trigger trg_cleanup_project after delete on public.projects
  for each row execute function public.cleanup_target('project');
drop trigger if exists trg_cleanup_experience on public.event_experiences;
create trigger trg_cleanup_experience after delete on public.event_experiences
  for each row execute function public.cleanup_target('experience');
drop trigger if exists trg_cleanup_discussion on public.discussions;
create trigger trg_cleanup_discussion after delete on public.discussions
  for each row execute function public.cleanup_target('discussion');
drop trigger if exists trg_cleanup_comment on public.comments;
create trigger trg_cleanup_comment after delete on public.comments
  for each row execute function public.cleanup_target('comment');

-- updated_at maintenance
do $$
declare t text;
begin
  foreach t in array array['profiles', 'ideas', 'projects', 'event_experiences', 'discussions', 'club_applications']
  loop
    execute format('drop trigger if exists trg_touch_%1$s on public.%1$I', t);
    execute format('create trigger trg_touch_%1$s before update on public.%1$I for each row execute function public.touch_updated_at()', t);
  end loop;
end $$;

-- ---------------------------------------------------------------------------
-- 6. Row level security
-- ---------------------------------------------------------------------------
alter table public.votes enable row level security;
alter table public.event_rsvps enable row level security;
alter table public.club_applications enable row level security;

-- votes
drop policy if exists "Public read votes" on public.votes;
create policy "Public read votes" on public.votes for select using (true);
drop policy if exists "Users cast own votes" on public.votes;
create policy "Users cast own votes" on public.votes for insert with check (auth.uid() = user_id);
drop policy if exists "Users remove own votes" on public.votes;
create policy "Users remove own votes" on public.votes for delete using (auth.uid() = user_id);

-- event rsvps
drop policy if exists "Public read rsvps" on public.event_rsvps;
create policy "Public read rsvps" on public.event_rsvps for select using (true);
drop policy if exists "Users manage own rsvps" on public.event_rsvps;
create policy "Users manage own rsvps" on public.event_rsvps
  for all using (auth.uid() = user_id) with check (auth.uid() = user_id);

-- clubs & events
drop policy if exists "Admins manage clubs" on public.clubs;
create policy "Admins manage clubs" on public.clubs
  for all using (public.is_admin()) with check (public.is_admin());
drop policy if exists "Core team update own club" on public.clubs;
create policy "Core team update own club" on public.clubs
  for update using (public.is_club_admin(id)) with check (public.is_club_admin(id));

drop policy if exists "Club admins manage events" on public.events;
create policy "Club admins manage events" on public.events
  for all using (public.is_club_admin(club_id)) with check (public.is_club_admin(club_id));

-- club members
drop policy if exists "Users join clubs" on public.club_members;
create policy "Users join clubs" on public.club_members
  for insert with check (auth.uid() = user_id and member_role = 'Member' and not is_core_team);
drop policy if exists "Users leave clubs" on public.club_members;
create policy "Users leave clubs" on public.club_members for delete using (auth.uid() = user_id);
drop policy if exists "Club admins manage members" on public.club_members;
create policy "Club admins manage members" on public.club_members
  for all using (public.is_club_admin(club_id)) with check (public.is_club_admin(club_id));

-- notifications: read/update/delete own; inserts come from triggers only
drop policy if exists "Users manage own notifications" on public.notifications;
drop policy if exists "Users read own notifications" on public.notifications;
create policy "Users read own notifications" on public.notifications for select using (auth.uid() = user_id);
drop policy if exists "Users update own notifications" on public.notifications;
create policy "Users update own notifications" on public.notifications
  for update using (auth.uid() = user_id) with check (auth.uid() = user_id);
drop policy if exists "Users delete own notifications" on public.notifications;
create policy "Users delete own notifications" on public.notifications for delete using (auth.uid() = user_id);

-- projects
drop policy if exists "Students submit join requests" on public.project_join_requests;
create policy "Students submit join requests" on public.project_join_requests
  for insert with check (
    auth.uid() = applicant_id
    and status = 'Pending'
    and not exists (select 1 from public.projects p where p.id = project_id and p.owner_id = auth.uid())
  );
drop policy if exists "Members leave projects" on public.project_members;
create policy "Members leave projects" on public.project_members for delete using (auth.uid() = user_id);

-- club applications
drop policy if exists "Students read own applications" on public.club_applications;
create policy "Students read own applications" on public.club_applications
  for select using (auth.uid() = student_id or public.is_club_admin(club_id));
drop policy if exists "Students submit applications" on public.club_applications;
create policy "Students submit applications" on public.club_applications
  for insert with check (
    auth.uid() = student_id
    and status = 'Pending Review'
    and final_outcome is null
    and not result_published
    and not membership_confirmed
    and not membership_declined
  );
drop policy if exists "Students or club admins update applications" on public.club_applications;
create policy "Students or club admins update applications" on public.club_applications
  for update using (auth.uid() = student_id or public.is_club_admin(club_id))
  with check (auth.uid() = student_id or public.is_club_admin(club_id));

-- ---------------------------------------------------------------------------
-- 7. Length limits, search, storage, realtime
-- ---------------------------------------------------------------------------
alter table public.ideas drop constraint if exists ideas_length_chk;
alter table public.ideas add constraint ideas_length_chk
  check (char_length(title) <= 200 and char_length(description) <= 10000);
alter table public.projects drop constraint if exists projects_length_chk;
alter table public.projects add constraint projects_length_chk
  check (char_length(title) <= 200 and char_length(description) <= 10000);
alter table public.discussions drop constraint if exists discussions_length_chk;
alter table public.discussions add constraint discussions_length_chk
  check (char_length(title) <= 200 and char_length(body) <= 20000);
alter table public.comments drop constraint if exists comments_length_chk;
alter table public.comments add constraint comments_length_chk check (char_length(body) between 1 and 5000);
alter table public.event_experiences drop constraint if exists experiences_attachments_chk;
alter table public.event_experiences add constraint experiences_attachments_chk
  check (jsonb_typeof(attachments) = 'array' and pg_column_size(attachments) < 100000);

create index if not exists idx_ideas_title_trgm on public.ideas using gin (title gin_trgm_ops);
create index if not exists idx_projects_title_trgm on public.projects using gin (title gin_trgm_ops);
create index if not exists idx_discussions_title_trgm on public.discussions using gin (title gin_trgm_ops);
create index if not exists idx_experiences_title_trgm on public.event_experiences using gin (title gin_trgm_ops);
create index if not exists idx_club_members_user on public.club_members (user_id);
create index if not exists idx_project_members_user on public.project_members (user_id);
create index if not exists idx_join_requests_project on public.project_join_requests (project_id, status);

create or replace function public.search_posts(q text, lim int default 20)
returns table (target_type text, id uuid, title text, created_at timestamptz)
language sql stable security invoker set search_path = public as $$
  with pat as (select '%' || regexp_replace(trim(q), '([\\%_])', '\\\1', 'g') || '%' as p)
  select * from (
    select 'idea'::text, i.id, i.title, i.created_at from public.ideas i, pat where i.title ilike pat.p or i.description ilike pat.p
    union all
    select 'project', p.id, p.title, p.created_at from public.projects p, pat where p.title ilike pat.p or p.description ilike pat.p
    union all
    select 'discussion', d.id, d.title, d.created_at from public.discussions d, pat where d.title ilike pat.p or d.body ilike pat.p
    union all
    select 'experience', e.id, e.title, e.created_at from public.event_experiences e, pat where e.title ilike pat.p or e.event_name ilike pat.p
  ) r
  where char_length(trim(q)) >= 2
  order by created_at desc
  limit least(greatest(lim, 1), 50);
$$;
grant execute on function public.search_posts(text, int) to anon, authenticated;

-- Storage buckets
insert into storage.buckets (id, name, public) values
  ('avatars', 'avatars', true),
  ('experience-attachments', 'experience-attachments', true)
on conflict (id) do nothing;

drop policy if exists "Public read campus files" on storage.objects;
create policy "Public read campus files" on storage.objects
  for select using (bucket_id in ('avatars', 'experience-attachments'));
drop policy if exists "Users upload to own folder" on storage.objects;
create policy "Users upload to own folder" on storage.objects
  for insert to authenticated
  with check (bucket_id in ('avatars', 'experience-attachments') and (storage.foldername(name))[1] = auth.uid()::text);
drop policy if exists "Users update own files" on storage.objects;
create policy "Users update own files" on storage.objects
  for update to authenticated
  using (bucket_id in ('avatars', 'experience-attachments') and (storage.foldername(name))[1] = auth.uid()::text);
drop policy if exists "Users delete own files" on storage.objects;
create policy "Users delete own files" on storage.objects
  for delete to authenticated
  using (bucket_id in ('avatars', 'experience-attachments') and (storage.foldername(name))[1] = auth.uid()::text);

-- Realtime for notifications
do $$
begin
  if exists (select 1 from pg_publication where pubname = 'supabase_realtime')
     and not exists (select 1 from pg_publication_tables
                     where pubname = 'supabase_realtime' and schemaname = 'public' and tablename = 'notifications') then
    alter publication supabase_realtime add table public.notifications;
  end if;
end $$;
