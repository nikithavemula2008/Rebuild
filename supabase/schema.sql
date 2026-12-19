-- REBUILT · Supabase / PostgreSQL schema
-- Run this once in the Supabase SQL editor (Dashboard → SQL Editor → New query),
-- then run supabase/seed.sql to add the starter clubs and events.
--
-- Design notes
-- * Every table has Row Level Security on. Students can only change their own rows.
-- * profiles.role can't be changed from the app: promote club leads / admins
--   from the SQL editor (see the bottom of this file).
-- * Votes for all post types live in one table (post_votes), one row per user and post.
-- * Notifications for other people are created through the notify() function.

create extension if not exists "pgcrypto";

-- ───────────────────────────── Tables ─────────────────────────────

-- 1. PROFILES (1:1 with auth.users, created automatically on sign-up)
create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  email text unique not null,
  full_name text not null,
  avatar_url text,
  department text not null default 'Computer Science & Engineering',
  academic_year text not null default '1st Year',
  bio text not null default '',
  skills text[] not null default '{}',
  interests text[] not null default '{}',
  role text not null default 'student' check (role in ('student', 'club_lead', 'admin')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- 2. CLUBS & CHAPTERS
create table if not exists public.clubs (
  id uuid primary key default gen_random_uuid(),
  slug text unique not null,
  name text not null,
  tagline text not null,
  category text not null,
  domain text not null,
  description text not null,
  logo_code text not null,
  accent_color text not null default '#FFD54F',
  founded_year int not null default 2020,
  activities text[] not null default '{}',
  meeting_schedule text not null default '',
  contact_email text not null default '',
  created_at timestamptz not null default now()
);

-- 3. CLUB MEMBERS (core team rows have is_core_team = true)
create table if not exists public.club_members (
  id uuid primary key default gen_random_uuid(),
  club_id uuid not null references public.clubs(id) on delete cascade,
  user_id uuid not null references public.profiles(id) on delete cascade,
  member_role text not null default 'Member',
  is_core_team boolean not null default false,
  joined_at timestamptz not null default now(),
  unique (club_id, user_id)
);

-- 4. CAMPUS EVENTS
create table if not exists public.events (
  id uuid primary key default gen_random_uuid(),
  club_id uuid references public.clubs(id) on delete set null,
  title text not null,
  description text not null,
  category text not null,
  event_date timestamptz not null,
  venue text not null,
  registration_url text,
  created_at timestamptz not null default now()
);

-- 5. EVENT RSVPs
create table if not exists public.event_rsvps (
  event_id uuid not null references public.events(id) on delete cascade,
  user_id uuid not null references public.profiles(id) on delete cascade,
  created_at timestamptz not null default now(),
  primary key (event_id, user_id)
);

-- 6. IDEAS & SUGGESTIONS
create table if not exists public.ideas (
  id uuid primary key default gen_random_uuid(),
  author_id uuid not null references public.profiles(id) on delete cascade,
  club_id uuid references public.clubs(id) on delete set null,
  title text not null check (char_length(title) between 3 and 200),
  description text not null check (char_length(description) <= 10000),
  category text not null,
  tags text[] not null default '{}',
  status text not null default 'Proposed' check (
    status in ('Proposed', 'Under Discussion', 'Under Review', 'Approved', 'Implemented')
  ),
  expected_impact text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- 7. PROJECTS
create table if not exists public.projects (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid not null references public.profiles(id) on delete cascade,
  club_id uuid references public.clubs(id) on delete set null,
  title text not null check (char_length(title) between 3 and 200),
  description text not null check (char_length(description) <= 10000),
  domain text not null,
  technologies text[] not null default '{}',
  required_skills text[] not null default '{}',
  team_size int not null check (team_size between 2 and 20),
  available_positions int not null default 1 check (available_positions >= 0),
  open_roles text[] not null default '{}',
  recruitment_status text not null default 'Recruiting' check (
    recruitment_status in ('Recruiting', 'In Progress', 'Team Full', 'Completed')
  ),
  timeline text not null default '',
  repo_url text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- 8. PROJECT MEMBERS
create table if not exists public.project_members (
  id uuid primary key default gen_random_uuid(),
  project_id uuid not null references public.projects(id) on delete cascade,
  user_id uuid not null references public.profiles(id) on delete cascade,
  role_title text not null default 'Contributor',
  joined_at timestamptz not null default now(),
  unique (project_id, user_id)
);

-- 9. PROJECT JOIN REQUESTS
create table if not exists public.project_join_requests (
  id uuid primary key default gen_random_uuid(),
  project_id uuid not null references public.projects(id) on delete cascade,
  applicant_id uuid not null references public.profiles(id) on delete cascade,
  desired_role text not null,
  pitch text not null check (char_length(pitch) <= 4000),
  portfolio_url text,
  status text not null default 'Pending' check (status in ('Pending', 'Accepted', 'Rejected')),
  created_at timestamptz not null default now(),
  reviewed_at timestamptz,
  unique (project_id, applicant_id)
);

-- 10. EVENT EXPERIENCES
create table if not exists public.event_experiences (
  id uuid primary key default gen_random_uuid(),
  author_id uuid not null references public.profiles(id) on delete cascade,
  club_id uuid references public.clubs(id) on delete set null,
  event_name text not null,
  organizer text not null,
  event_category text not null,
  event_date date not null,
  title text not null check (char_length(title) between 3 and 200),
  detailed_experience text not null default '',
  what_learned text not null default '',
  preparation_tips text not null default '',
  what_went_well text not null default '',
  what_could_improve text not null default '',
  advice_for_future text not null default '',
  attachments jsonb not null default '[]'::jsonb,
  tags text[] not null default '{}',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- 11. DISCUSSIONS
create table if not exists public.discussions (
  id uuid primary key default gen_random_uuid(),
  author_id uuid not null references public.profiles(id) on delete cascade,
  club_id uuid references public.clubs(id) on delete set null,
  title text not null check (char_length(title) between 3 and 200),
  body text not null check (char_length(body) <= 10000),
  category text not null,
  tags text[] not null default '{}',
  is_resolved boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- 12. COMMENTS & THREADED REPLIES
create table if not exists public.comments (
  id uuid primary key default gen_random_uuid(),
  author_id uuid not null references public.profiles(id) on delete cascade,
  target_type text not null check (target_type in ('idea', 'project', 'experience', 'discussion')),
  target_id uuid not null,
  parent_id uuid references public.comments(id) on delete cascade,
  body text not null check (char_length(body) between 1 and 4000),
  created_at timestamptz not null default now()
);

-- 13. VOTES (one row per user per post or comment)
create table if not exists public.post_votes (
  user_id uuid not null references public.profiles(id) on delete cascade,
  target_type text not null check (target_type in ('idea', 'project', 'experience', 'discussion', 'comment')),
  target_id uuid not null,
  created_at timestamptz not null default now(),
  primary key (user_id, target_type, target_id)
);

-- 14. BOOKMARKS
create table if not exists public.bookmarks (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles(id) on delete cascade,
  target_type text not null check (target_type in ('idea', 'project', 'experience', 'discussion')),
  target_id uuid not null,
  created_at timestamptz not null default now(),
  unique (user_id, target_type, target_id)
);

-- 15. CLUB APPLICATIONS (recruitment pipeline)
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
  status text not null default 'Pending Review' check (
    status in ('Pending Review', 'Shortlisted', 'Interview Scheduled', 'Interview Completed',
               'Selected', 'Rejected', 'Waitlisted')
  ),
  interview jsonb,
  final_outcome text check (final_outcome in ('Selected', 'Rejected', 'Waitlisted')),
  result_published boolean not null default false,
  membership_confirmed boolean not null default false,
  membership_declined boolean not null default false,
  admin_remarks text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (club_id, student_id)
);

-- 16. NOTIFICATIONS
create table if not exists public.notifications (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles(id) on delete cascade,
  title text not null,
  message text not null,
  link text not null,
  type text not null check (type in ('vote', 'comment', 'project_request', 'project_decision', 'status_update', 'club')),
  is_read boolean not null default false,
  created_at timestamptz not null default now()
);

-- ───────────────────────────── Indexes ─────────────────────────────
create index if not exists idx_ideas_category_status on public.ideas (category, status);
create index if not exists idx_projects_domain_status on public.projects (domain, recruitment_status);
create index if not exists idx_experiences_category_date on public.event_experiences (event_category, event_date desc);
create index if not exists idx_discussions_category on public.discussions (category, created_at desc);
create index if not exists idx_comments_target on public.comments (target_type, target_id, created_at);
create index if not exists idx_votes_target on public.post_votes (target_type, target_id);
create index if not exists idx_bookmarks_user on public.bookmarks (user_id, target_type);
create index if not exists idx_notifications_user on public.notifications (user_id, is_read, created_at desc);
create index if not exists idx_club_members_user on public.club_members (user_id);
create index if not exists idx_club_applications_club on public.club_applications (club_id, status);

-- ───────────────────────────── Helper functions ─────────────────────────────

-- True when the signed-in user is on the core team of the given club.
create or replace function public.is_club_core(p_club_id uuid)
returns boolean
language sql stable security definer set search_path = public
as $$
  select exists (
    select 1 from public.club_members
    where club_id = p_club_id and user_id = auth.uid() and is_core_team
  );
$$;

-- True when the signed-in user is a club lead or admin.
create or replace function public.is_staff()
returns boolean
language sql stable security definer set search_path = public
as $$
  select exists (
    select 1 from public.profiles where id = auth.uid() and role in ('club_lead', 'admin')
  );
$$;

-- Creates a notification for another user. Used for comments, join requests,
-- status changes and club recruitment updates.
create or replace function public.notify(
  p_user_id uuid, p_title text, p_message text, p_link text, p_type text
) returns void
language plpgsql security definer set search_path = public
as $$
begin
  if auth.uid() is null then
    raise exception 'Not signed in';
  end if;
  if p_user_id = auth.uid() then
    return;
  end if;
  insert into public.notifications (user_id, title, message, link, type)
  values (p_user_id, left(p_title, 200), left(p_message, 1000), left(p_link, 300), p_type);
end;
$$;

-- Keeps updated_at current.
create or replace function public.touch_updated_at()
returns trigger language plpgsql as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

-- Creates a profile row when someone signs up.
create or replace function public.handle_new_user()
returns trigger
language plpgsql security definer set search_path = public
as $$
begin
  insert into public.profiles (id, email, full_name, department, academic_year)
  values (
    new.id,
    coalesce(new.email, ''),
    coalesce(nullif(new.raw_user_meta_data ->> 'full_name', ''), split_part(coalesce(new.email, 'student'), '@', 1)),
    coalesce(nullif(new.raw_user_meta_data ->> 'department', ''), 'Computer Science & Engineering'),
    coalesce(nullif(new.raw_user_meta_data ->> 'academic_year', ''), '1st Year')
  )
  on conflict (id) do nothing;
  return new;
end;
$$;

-- Removes comments, votes and bookmarks that point at a deleted post.
create or replace function public.cleanup_post_refs()
returns trigger
language plpgsql security definer set search_path = public
as $$
begin
  delete from public.comments where target_type = tg_argv[0] and target_id = old.id;
  delete from public.post_votes where target_type = tg_argv[0] and target_id = old.id;
  delete from public.bookmarks where target_type = tg_argv[0] and target_id = old.id;
  return old;
end;
$$;

create or replace function public.cleanup_comment_votes()
returns trigger
language plpgsql security definer set search_path = public
as $$
begin
  delete from public.post_votes where target_type = 'comment' and target_id = old.id;
  return old;
end;
$$;

-- Only club leads / admins (staff) or the idea's club core team may change an idea's status.
-- Authors can edit their idea's content but not its status.
create or replace function public.guard_idea_status()
returns trigger
language plpgsql security definer set search_path = public
as $$
begin
  if new.status is distinct from old.status
     and auth.uid() is not null
     and not public.is_staff()
     and not (old.club_id is not null and public.is_club_core(old.club_id)) then
    raise exception 'Only club leads or the club core team can change the status of this idea';
  end if;
  -- Nobody but the author may edit the content.
  if auth.uid() is not null and auth.uid() <> old.author_id
     and (new.title, new.description, new.category, new.tags, new.expected_impact, new.club_id, new.author_id)
         is distinct from
         (old.title, old.description, old.category, old.tags, old.expected_impact, old.club_id, old.author_id) then
    raise exception 'Only the author can edit this idea';
  end if;
  return new;
end;
$$;

-- Students may only accept or decline a published offer on their own application.
-- Core-team members may change everything else.
create or replace function public.guard_club_application()
returns trigger
language plpgsql security definer set search_path = public
as $$
begin
  if auth.uid() is null or public.is_club_core(old.club_id) then
    return new;
  end if;
  if auth.uid() = old.student_id then
    if not (old.result_published and old.final_outcome = 'Selected') then
      raise exception 'You can respond only after a Selected result is published';
    end if;
    if (new.status, new.interview, new.final_outcome, new.result_published, new.admin_remarks,
        new.club_id, new.student_id, new.motivation)
       is distinct from
       (old.status, old.interview, old.final_outcome, old.result_published, old.admin_remarks,
        old.club_id, old.student_id, old.motivation) then
      raise exception 'Students can only accept or decline the offer';
    end if;
    return new;
  end if;
  raise exception 'Not allowed';
end;
$$;

-- ───────────────────────────── Triggers ─────────────────────────────
drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created after insert on auth.users
  for each row execute function public.handle_new_user();

drop trigger if exists trg_profiles_touch on public.profiles;
create trigger trg_profiles_touch before update on public.profiles
  for each row execute function public.touch_updated_at();
drop trigger if exists trg_ideas_touch on public.ideas;
create trigger trg_ideas_touch before update on public.ideas
  for each row execute function public.touch_updated_at();
drop trigger if exists trg_projects_touch on public.projects;
create trigger trg_projects_touch before update on public.projects
  for each row execute function public.touch_updated_at();
drop trigger if exists trg_experiences_touch on public.event_experiences;
create trigger trg_experiences_touch before update on public.event_experiences
  for each row execute function public.touch_updated_at();
drop trigger if exists trg_discussions_touch on public.discussions;
create trigger trg_discussions_touch before update on public.discussions
  for each row execute function public.touch_updated_at();
drop trigger if exists trg_club_apps_touch on public.club_applications;
create trigger trg_club_apps_touch before update on public.club_applications
  for each row execute function public.touch_updated_at();

drop trigger if exists trg_ideas_cleanup on public.ideas;
create trigger trg_ideas_cleanup after delete on public.ideas
  for each row execute function public.cleanup_post_refs('idea');
drop trigger if exists trg_projects_cleanup on public.projects;
create trigger trg_projects_cleanup after delete on public.projects
  for each row execute function public.cleanup_post_refs('project');
drop trigger if exists trg_experiences_cleanup on public.event_experiences;
create trigger trg_experiences_cleanup after delete on public.event_experiences
  for each row execute function public.cleanup_post_refs('experience');
drop trigger if exists trg_discussions_cleanup on public.discussions;
create trigger trg_discussions_cleanup after delete on public.discussions
  for each row execute function public.cleanup_post_refs('discussion');
drop trigger if exists trg_comments_cleanup on public.comments;
create trigger trg_comments_cleanup after delete on public.comments
  for each row execute function public.cleanup_comment_votes();

drop trigger if exists trg_ideas_guard on public.ideas;
create trigger trg_ideas_guard before update on public.ideas
  for each row execute function public.guard_idea_status();
drop trigger if exists trg_club_apps_guard on public.club_applications;
create trigger trg_club_apps_guard before update on public.club_applications
  for each row execute function public.guard_club_application();

-- ───────────────────────────── Row Level Security ─────────────────────────────
alter table public.profiles enable row level security;
alter table public.clubs enable row level security;
alter table public.club_members enable row level security;
alter table public.events enable row level security;
alter table public.event_rsvps enable row level security;
alter table public.ideas enable row level security;
alter table public.projects enable row level security;
alter table public.project_members enable row level security;
alter table public.project_join_requests enable row level security;
alter table public.event_experiences enable row level security;
alter table public.discussions enable row level security;
alter table public.comments enable row level security;
alter table public.post_votes enable row level security;
alter table public.bookmarks enable row level security;
alter table public.club_applications enable row level security;
alter table public.notifications enable row level security;

-- Public read for community content
drop policy if exists "Read profiles" on public.profiles;
create policy "Read profiles" on public.profiles for select using (true);
drop policy if exists "Read clubs" on public.clubs;
create policy "Read clubs" on public.clubs for select using (true);
drop policy if exists "Read club members" on public.club_members;
create policy "Read club members" on public.club_members for select using (true);
drop policy if exists "Read events" on public.events;
create policy "Read events" on public.events for select using (true);
drop policy if exists "Read rsvps" on public.event_rsvps;
create policy "Read rsvps" on public.event_rsvps for select using (true);
drop policy if exists "Read ideas" on public.ideas;
create policy "Read ideas" on public.ideas for select using (true);
drop policy if exists "Read projects" on public.projects;
create policy "Read projects" on public.projects for select using (true);
drop policy if exists "Read project members" on public.project_members;
create policy "Read project members" on public.project_members for select using (true);
drop policy if exists "Read experiences" on public.event_experiences;
create policy "Read experiences" on public.event_experiences for select using (true);
drop policy if exists "Read discussions" on public.discussions;
create policy "Read discussions" on public.discussions for select using (true);
drop policy if exists "Read comments" on public.comments;
create policy "Read comments" on public.comments for select using (true);
drop policy if exists "Read votes" on public.post_votes;
create policy "Read votes" on public.post_votes for select using (true);

-- Profiles: update your own row (the role column is locked by column privileges below)
drop policy if exists "Update own profile" on public.profiles;
create policy "Update own profile" on public.profiles
  for update using (auth.uid() = id) with check (auth.uid() = id);

-- Clubs: staff create, core team or staff edit
drop policy if exists "Staff create clubs" on public.clubs;
create policy "Staff create clubs" on public.clubs for insert with check (public.is_staff());
drop policy if exists "Core team edits club" on public.clubs;
create policy "Core team edits club" on public.clubs
  for update using (public.is_club_core(id) or public.is_staff());

-- Club members: join or leave as a regular member; core team manages everyone
drop policy if exists "Join club as member" on public.club_members;
create policy "Join club as member" on public.club_members
  for insert with check (
    (auth.uid() = user_id and is_core_team = false and member_role = 'Member')
    or public.is_club_core(club_id) or public.is_staff()
  );
drop policy if exists "Leave club" on public.club_members;
create policy "Leave club" on public.club_members
  for delete using (
    (auth.uid() = user_id and is_core_team = false)
    or public.is_club_core(club_id) or public.is_staff()
  );
drop policy if exists "Core team updates members" on public.club_members;
create policy "Core team updates members" on public.club_members
  for update using (public.is_club_core(club_id) or public.is_staff());

-- Events: core team of the club manages its events
drop policy if exists "Core team manages events" on public.events;
create policy "Core team manages events" on public.events
  for all using (public.is_club_core(club_id) or public.is_staff())
  with check (public.is_club_core(club_id) or public.is_staff());

-- RSVPs and votes: your own rows
drop policy if exists "Own rsvps" on public.event_rsvps;
create policy "Own rsvps" on public.event_rsvps
  for all using (auth.uid() = user_id) with check (auth.uid() = user_id);
drop policy if exists "Own votes insert" on public.post_votes;
create policy "Own votes insert" on public.post_votes
  for insert with check (auth.uid() = user_id);
drop policy if exists "Own votes delete" on public.post_votes;
create policy "Own votes delete" on public.post_votes
  for delete using (auth.uid() = user_id);

-- Ideas: authors create and delete; authors, club core team and staff update
-- (content edits by non-authors are blocked by the guard_idea_status trigger)
drop policy if exists "Create ideas" on public.ideas;
create policy "Create ideas" on public.ideas
  for insert with check (auth.uid() = author_id and status = 'Proposed');
drop policy if exists "Update ideas" on public.ideas;
create policy "Update ideas" on public.ideas
  for update using (
    auth.uid() = author_id or public.is_staff()
    or (club_id is not null and public.is_club_core(club_id))
  );
drop policy if exists "Delete own ideas" on public.ideas;
create policy "Delete own ideas" on public.ideas for delete using (auth.uid() = author_id);

-- Projects: owners only
drop policy if exists "Create projects" on public.projects;
create policy "Create projects" on public.projects for insert with check (auth.uid() = owner_id);
drop policy if exists "Owners update projects" on public.projects;
create policy "Owners update projects" on public.projects
  for update using (auth.uid() = owner_id) with check (auth.uid() = owner_id);
drop policy if exists "Owners delete projects" on public.projects;
create policy "Owners delete projects" on public.projects for delete using (auth.uid() = owner_id);

drop policy if exists "Owners manage project members" on public.project_members;
create policy "Owners manage project members" on public.project_members
  for all using (
    exists (select 1 from public.projects p where p.id = project_id and p.owner_id = auth.uid())
  ) with check (
    exists (select 1 from public.projects p where p.id = project_id and p.owner_id = auth.uid())
  );

-- Join requests: applicant and project owner can see them
drop policy if exists "See own or owned requests" on public.project_join_requests;
create policy "See own or owned requests" on public.project_join_requests
  for select using (
    auth.uid() = applicant_id
    or exists (select 1 from public.projects p where p.id = project_id and p.owner_id = auth.uid())
  );
drop policy if exists "Submit join request" on public.project_join_requests;
create policy "Submit join request" on public.project_join_requests
  for insert with check (auth.uid() = applicant_id and status = 'Pending');
drop policy if exists "Owners review requests" on public.project_join_requests;
create policy "Owners review requests" on public.project_join_requests
  for update using (
    exists (select 1 from public.projects p where p.id = project_id and p.owner_id = auth.uid())
  );

-- Experiences, discussions, comments: authors manage their own
drop policy if exists "Authors manage experiences" on public.event_experiences;
create policy "Authors manage experiences" on public.event_experiences
  for all using (auth.uid() = author_id) with check (auth.uid() = author_id);
drop policy if exists "Authors manage discussions" on public.discussions;
create policy "Authors manage discussions" on public.discussions
  for all using (auth.uid() = author_id) with check (auth.uid() = author_id);
drop policy if exists "Create comments" on public.comments;
create policy "Create comments" on public.comments for insert with check (auth.uid() = author_id);
drop policy if exists "Delete own comments" on public.comments;
create policy "Delete own comments" on public.comments for delete using (auth.uid() = author_id);

-- Bookmarks: private to each user
drop policy if exists "Own bookmarks" on public.bookmarks;
create policy "Own bookmarks" on public.bookmarks
  for all using (auth.uid() = user_id) with check (auth.uid() = user_id);

-- Club applications: the student and the club's core team
drop policy if exists "See own or club applications" on public.club_applications;
create policy "See own or club applications" on public.club_applications
  for select using (auth.uid() = student_id or public.is_club_core(club_id));
drop policy if exists "Submit application" on public.club_applications;
create policy "Submit application" on public.club_applications
  for insert with check (
    auth.uid() = student_id and status = 'Pending Review'
    and result_published = false and final_outcome is null
  );
drop policy if exists "Update applications" on public.club_applications;
create policy "Update applications" on public.club_applications
  for update using (auth.uid() = student_id or public.is_club_core(club_id));

-- Notifications: read, mark read and delete your own; create only for yourself
-- (notifications for other people go through notify())
drop policy if exists "Read own notifications" on public.notifications;
create policy "Read own notifications" on public.notifications
  for select using (auth.uid() = user_id);
drop policy if exists "Create own notifications" on public.notifications;
create policy "Create own notifications" on public.notifications
  for insert with check (auth.uid() = user_id);
drop policy if exists "Update own notifications" on public.notifications;
create policy "Update own notifications" on public.notifications
  for update using (auth.uid() = user_id) with check (auth.uid() = user_id);
drop policy if exists "Delete own notifications" on public.notifications;
create policy "Delete own notifications" on public.notifications
  for delete using (auth.uid() = user_id);

-- ───────────────────────────── Column privileges ─────────────────────────────
-- Profiles are created by handle_new_user(); the app may edit only these columns.
-- This stops students from promoting themselves by changing profiles.role.
revoke insert, update on public.profiles from anon, authenticated;
grant update (full_name, avatar_url, department, academic_year, bio, skills, interests)
  on public.profiles to authenticated;

-- Notifications: only the is_read flag can be changed.
revoke update on public.notifications from anon, authenticated;
grant update (is_read) on public.notifications to authenticated;

grant execute on function public.notify(uuid, text, text, text, text) to authenticated;
revoke execute on function public.notify(uuid, text, text, text, text) from anon, public;

-- ───────────────────────────── Admin how-to ─────────────────────────────
-- Make someone a club lead and put them on a club's core team:
--   update public.profiles set role = 'club_lead' where email = 'lead@college.edu';
--   insert into public.club_members (club_id, user_id, member_role, is_core_team)
--   select c.id, p.id, 'President', true
--   from public.clubs c, public.profiles p
--   where c.slug = 'acm-coding-chapter' and p.email = 'lead@college.edu'
--   on conflict (club_id, user_id) do update set is_core_team = true, member_role = excluded.member_role;
