-- Behavioural tests for the backend upgrade. Run as superuser; each block switches role.
create or replace function public.expect_fail(stmt text, label text) returns void language plpgsql as $$
declare n bigint;
begin
  begin
    execute stmt;
    get diagnostics n = row_count;
  exception when others then
    raise notice 'ok   (blocked) %', label;
    return;
  end;
  -- RLS silently filters UPDATE/DELETE to zero rows instead of raising.
  if n = 0 then
    raise notice 'ok   (no rows affected) %', label;
    return;
  end if;
  raise exception 'FAIL: should have been blocked: %', label;
end $$;

create or replace function public.expect_eq(actual bigint, expected bigint, label text) returns void language plpgsql as $$
begin
  if actual is distinct from expected then
    raise exception 'FAIL: % (got %, expected %)', label, actual, expected;
  end if;
  raise notice 'ok   %', label;
end $$;

-- Migration of old data
do $$ begin
  perform public.expect_eq((select count(*) from public.votes where target_type = 'idea'), 1, 'idea_votes migrated');
  perform public.expect_eq((select count(*) from public.votes where target_type = 'discussion'), 1, 'discussion upvoter_ids migrated');
  perform public.expect_eq((select count(*) from public.notifications), 0, 'migration sent no notifications');
  perform public.expect_eq((select count(*) from information_schema.columns where table_name = 'discussions' and column_name = 'upvoter_ids'), 0, 'upvoter_ids column dropped');
end $$;

-- Sign-up trigger
insert into auth.users (id, email, raw_user_meta_data)
  values ('00000000-0000-0000-0000-00000000000e', 'e@campus.edu', '{"full_name":"Student E","academic_year":"1st Year"}');
do $$ begin
  perform public.expect_eq((select count(*) from public.profiles where id = '00000000-0000-0000-0000-00000000000e' and full_name = 'Student E' and academic_year = '1st Year'), 1, 'profile auto-created on sign-up');
end $$;

-- Profiles
do $$ begin
  set local role authenticated;
  perform set_config('request.jwt.claim.sub', '00000000-0000-0000-0000-00000000000a', true);
  perform public.expect_fail($q$update public.profiles set role = 'admin' where id = '00000000-0000-0000-0000-00000000000a'$q$, 'student cannot self-promote to admin');
  perform public.expect_fail($q$select email from public.profiles$q$, 'e-mail column is not readable');
  perform public.expect_eq((select count(*) from public.profiles where full_name is not null), 5, 'other profile columns remain readable');
  update public.profiles set bio = 'hello' where id = '00000000-0000-0000-0000-00000000000a';
  perform public.expect_eq((select count(*) from public.profiles where bio = 'hello'), 1, 'user can edit own bio');
end $$;

-- Votes, comments, notifications
do $$ begin
  set local role authenticated;
  perform set_config('request.jwt.claim.sub', '00000000-0000-0000-0000-00000000000b', true);
  insert into public.votes (user_id, target_type, target_id) values ('00000000-0000-0000-0000-00000000000b', 'discussion', '00000000-0000-0000-0000-0000000000d1') on conflict do nothing;
  perform public.expect_fail($q$insert into public.votes (user_id, target_type, target_id) values ('00000000-0000-0000-0000-00000000000b', 'idea', '00000000-0000-0000-0000-0000000000e1')$q$, 'duplicate vote rejected');
  perform public.expect_fail($q$insert into public.votes (user_id, target_type, target_id) values ('00000000-0000-0000-0000-00000000000a', 'project', '00000000-0000-0000-0000-0000000000a1')$q$, 'cannot vote as someone else');
  perform public.expect_fail($q$insert into public.votes (user_id, target_type, target_id) values ('00000000-0000-0000-0000-00000000000b', 'idea', gen_random_uuid())$q$, 'vote on missing target rejected');
  insert into public.votes (user_id, target_type, target_id) values ('00000000-0000-0000-0000-00000000000b', 'project', '00000000-0000-0000-0000-0000000000a1');
  insert into public.comments (author_id, target_type, target_id, body) values ('00000000-0000-0000-0000-00000000000b', 'idea', '00000000-0000-0000-0000-0000000000e1', 'nice');
  perform public.expect_fail($q$insert into public.comments (author_id, target_type, target_id, body) values ('00000000-0000-0000-0000-00000000000b', 'idea', '00000000-0000-0000-0000-0000000000d1', 'x')$q$, 'comment on missing idea rejected');
  perform public.expect_fail($q$insert into public.notifications (user_id, title, message, link, type) values ('00000000-0000-0000-0000-00000000000a', 't', 'm', '/', 'vote')$q$, 'clients cannot insert notifications');
  perform public.expect_fail($q$select public.push_notification('00000000-0000-0000-0000-00000000000a', 't', 'm', '/', 'vote')$q$, 'clients cannot call push_notification');
end $$;
do $$ begin
  set local role authenticated;
  perform set_config('request.jwt.claim.sub', '00000000-0000-0000-0000-00000000000a', true);
  perform public.expect_eq((select count(*) from public.notifications where type = 'vote'), 1, 'author notified of new vote (migrated votes stay silent)');
  perform public.expect_eq((select count(*) from public.notifications where type = 'comment'), 1, 'author notified of comment');
  update public.notifications set is_read = true where type = 'comment';
  perform public.expect_eq((select count(*) from public.notifications where is_read), 1, 'user can mark notification read');
end $$;
do $$ begin
  set local role authenticated;
  perform set_config('request.jwt.claim.sub', '00000000-0000-0000-0000-00000000000b', true);
  perform public.expect_eq((select count(*) from public.notifications), 0, 'users cannot read others notifications');
end $$;

-- Idea status
do $$ begin
  set local role authenticated;
  perform set_config('request.jwt.claim.sub', '00000000-0000-0000-0000-00000000000a', true);
  perform public.expect_fail($q$update public.ideas set status = 'Approved' where id = '00000000-0000-0000-0000-0000000000e1'$q$, 'author cannot approve own idea');
  update public.ideas set title = 'Idea one (edited)' where id = '00000000-0000-0000-0000-0000000000e1';
  perform public.expect_eq((select count(*) from public.ideas where title like '%edited%'), 1, 'author can edit own idea');
end $$;
do $$ begin
  set local role authenticated;
  perform set_config('request.jwt.claim.sub', '00000000-0000-0000-0000-00000000000c', true);
  update public.ideas set status = 'Approved' where id = '00000000-0000-0000-0000-0000000000e1';
  perform public.expect_eq((select count(*) from public.ideas where status = 'Approved'), 1, 'club lead can approve idea');
end $$;
do $$ begin
  set local role authenticated;
  perform set_config('request.jwt.claim.sub', '00000000-0000-0000-0000-00000000000a', true);
  perform public.expect_eq((select count(*) from public.notifications where type = 'status_update'), 1, 'author notified of status change');
end $$;

-- Projects
do $$ begin
  set local role authenticated;
  perform set_config('request.jwt.claim.sub', '00000000-0000-0000-0000-00000000000a', true);
  perform public.expect_fail($q$insert into public.project_join_requests (project_id, applicant_id, desired_role, pitch) values ('00000000-0000-0000-0000-0000000000a1', '00000000-0000-0000-0000-00000000000a', 'dev', 'me')$q$, 'owner cannot apply to own project');
end $$;
do $$ begin
  set local role authenticated;
  perform set_config('request.jwt.claim.sub', '00000000-0000-0000-0000-00000000000b', true);
  insert into public.project_join_requests (project_id, applicant_id, desired_role, pitch) values ('00000000-0000-0000-0000-0000000000a1', '00000000-0000-0000-0000-00000000000b', 'dev', 'pick me');
  perform public.expect_fail($q$insert into public.project_join_requests (project_id, applicant_id, desired_role, pitch, status) values ('00000000-0000-0000-0000-0000000000a1', '00000000-0000-0000-0000-00000000000e', 'dev', 'x', 'Accepted')$q$, 'cannot submit pre-accepted request');
  perform public.expect_fail($q$update public.project_join_requests set status = 'Accepted'$q$, 'applicant cannot accept own request');
end $$;
do $$ begin
  set local role authenticated;
  perform set_config('request.jwt.claim.sub', '00000000-0000-0000-0000-00000000000a', true);
  perform public.expect_eq((select count(*) from public.notifications where type = 'project_request'), 1, 'owner notified of join request');
  update public.project_join_requests set status = 'Accepted', reviewed_at = now();
  insert into public.project_members (project_id, user_id, role_title) values ('00000000-0000-0000-0000-0000000000a1', '00000000-0000-0000-0000-00000000000b', 'dev');
  insert into public.project_members (project_id, user_id, role_title) values ('00000000-0000-0000-0000-0000000000a1', '00000000-0000-0000-0000-00000000000e', 'dev');
  perform public.expect_fail($q$insert into public.project_members (project_id, user_id, role_title) values ('00000000-0000-0000-0000-0000000000a1', '00000000-0000-0000-0000-00000000000c', 'dev')$q$, 'project capacity enforced');
end $$;
do $$ begin
  set local role authenticated;
  perform set_config('request.jwt.claim.sub', '00000000-0000-0000-0000-00000000000b', true);
  perform public.expect_eq((select count(*) from public.notifications where type = 'project_decision'), 1, 'applicant notified of decision');
end $$;

-- Clubs, events, membership
do $$ begin
  set local role authenticated;
  perform set_config('request.jwt.claim.sub', '00000000-0000-0000-0000-00000000000b', true);
  perform public.expect_fail($q$insert into public.events (club_id, title, description, category, event_date, venue) values ('00000000-0000-0000-0000-0000000000c1', 'x', 'x', 'Workshops', now(), 'x')$q$, 'student cannot create club events');
  perform public.expect_fail($q$insert into public.club_members (club_id, user_id, member_role, is_core_team) values ('00000000-0000-0000-0000-0000000000c1', '00000000-0000-0000-0000-00000000000b', 'President', true)$q$, 'cannot self-join as core team');
  insert into public.club_members (club_id, user_id) values ('00000000-0000-0000-0000-0000000000c1', '00000000-0000-0000-0000-00000000000b');
  perform public.expect_fail($q$update public.clubs set name = 'Hacked'$q$, 'student cannot edit clubs');
end $$;
do $$ begin
  set local role authenticated;
  perform set_config('request.jwt.claim.sub', '00000000-0000-0000-0000-00000000000c', true);
  insert into public.events (club_id, title, description, category, event_date, venue) values ('00000000-0000-0000-0000-0000000000c1', 'Workshop', 'x', 'Workshops', now(), 'Lab');
  update public.clubs set tagline = 'new tagline' where id = '00000000-0000-0000-0000-0000000000c1';
  perform public.expect_eq((select count(*) from public.events), 1, 'club lead can create events');
  perform public.expect_eq((select count(*) from public.clubs where tagline = 'new tagline'), 1, 'club lead can edit own club');
end $$;

-- Club applications
do $$ begin
  set local role authenticated;
  perform set_config('request.jwt.claim.sub', '00000000-0000-0000-0000-00000000000e', true);
  perform public.expect_fail($q$insert into public.club_applications (club_id, student_id, student_name, student_roll_id, email, department, academic_year, motivation, skills_to_contribute, interests, status) values ('00000000-0000-0000-0000-0000000000c1', '00000000-0000-0000-0000-00000000000e', 'E', '1', 'e@campus.edu', 'CSE', '1st', 'm', 's', 'i', 'Selected')$q$, 'cannot submit pre-selected application');
  insert into public.club_applications (club_id, student_id, student_name, student_roll_id, email, department, academic_year, motivation, skills_to_contribute, interests)
    values ('00000000-0000-0000-0000-0000000000c1', '00000000-0000-0000-0000-00000000000e', 'E', '1', 'e@campus.edu', 'CSE', '1st', 'm', 's', 'i');
  perform public.expect_fail($q$update public.club_applications set motivation = 'edited'$q$, 'student cannot edit submitted application');
  perform public.expect_fail($q$update public.club_applications set membership_confirmed = true$q$, 'student cannot accept before an offer exists');
end $$;
do $$ begin
  set local role authenticated;
  perform set_config('request.jwt.claim.sub', '00000000-0000-0000-0000-00000000000a', true);
  perform public.expect_eq((select count(*) from public.club_applications), 0, 'other students cannot read applications');
end $$;
do $$ begin
  set local role authenticated;
  perform set_config('request.jwt.claim.sub', '00000000-0000-0000-0000-00000000000c', true);
  perform public.expect_eq((select count(*) from public.club_applications), 1, 'club lead can read applications');
  update public.club_applications set status = 'Selected', final_outcome = 'Selected', result_published = true, admin_remarks = 'welcome';
end $$;
do $$ begin
  set local role authenticated;
  perform set_config('request.jwt.claim.sub', '00000000-0000-0000-0000-00000000000e', true);
  perform public.expect_eq((select count(*) from public.notifications where type = 'club'), 1, 'student notified of result');
  perform public.expect_fail($q$update public.club_applications set admin_remarks = 'mine'$q$, 'student cannot touch remarks');
  update public.club_applications set membership_confirmed = true;
  perform public.expect_eq((select count(*) from public.club_applications where membership_confirmed), 1, 'student can accept published offer');
end $$;

-- Search + storage
do $$ begin
  set local role anon;
  perform public.expect_eq((select count(*) from public.search_posts('searchable')), 1, 'search_posts finds ideas (anon)');
  perform public.expect_eq((select count(*) from public.search_posts('%')), 0, 'search_posts escapes wildcards');
end $$;
do $$ begin
  set local role authenticated;
  perform set_config('request.jwt.claim.sub', '00000000-0000-0000-0000-00000000000a', true);
  insert into storage.objects (bucket_id, name, owner) values ('avatars', '00000000-0000-0000-0000-00000000000a/me.png', '00000000-0000-0000-0000-00000000000a');
  perform public.expect_fail($q$insert into storage.objects (bucket_id, name) values ('avatars', '00000000-0000-0000-0000-00000000000b/me.png')$q$, 'cannot upload into another user folder');
end $$;

-- Orphan cleanup
do $$ begin
  set local role authenticated;
  perform set_config('request.jwt.claim.sub', '00000000-0000-0000-0000-00000000000a', true);
  perform public.expect_eq((select count(*) from public.votes where target_type = 'project'), 1, 'project vote exists before delete');
  delete from public.projects where id = '00000000-0000-0000-0000-0000000000a1';
  perform public.expect_eq((select count(*) from public.votes where target_type = 'project'), 0, 'votes removed with deleted project');
  delete from public.ideas where id = '00000000-0000-0000-0000-0000000000e1';
  perform public.expect_eq((select count(*) from public.comments where target_type = 'idea'), 0, 'comments removed with deleted idea');
end $$;
