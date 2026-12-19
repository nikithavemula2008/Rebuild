-- Data that exists BEFORE the migration runs (verifies old votes are migrated).
insert into auth.users (id, email) values
  ('00000000-0000-0000-0000-00000000000a', 'a@campus.edu'),
  ('00000000-0000-0000-0000-00000000000b', 'b@campus.edu'),
  ('00000000-0000-0000-0000-00000000000c', 'c@campus.edu'),
  ('00000000-0000-0000-0000-00000000000d', 'd@campus.edu');
insert into public.profiles (id, email, full_name, role) values
  ('00000000-0000-0000-0000-00000000000a', 'a@campus.edu', 'Student A', 'student'),
  ('00000000-0000-0000-0000-00000000000b', 'b@campus.edu', 'Student B', 'student'),
  ('00000000-0000-0000-0000-00000000000c', 'c@campus.edu', 'Club Lead C', 'club_lead'),
  ('00000000-0000-0000-0000-00000000000d', 'd@campus.edu', 'Admin D', 'admin');
insert into public.clubs (id, slug, name, tagline, category, domain, description, logo_code) values
  ('00000000-0000-0000-0000-0000000000c1', 'robotics', 'Robotics', 't', 'Robotics Clubs', 'Robotics', 'd', 'RB');
insert into public.club_members (club_id, user_id, member_role, is_core_team) values
  ('00000000-0000-0000-0000-0000000000c1', '00000000-0000-0000-0000-00000000000c', 'President', true);
insert into public.ideas (id, author_id, club_id, title, description, category) values
  ('00000000-0000-0000-0000-0000000000e1', '00000000-0000-0000-0000-00000000000a',
   '00000000-0000-0000-0000-0000000000c1', 'Idea one', 'Searchable idea body', 'Technical Clubs');
insert into public.idea_votes (idea_id, user_id) values
  ('00000000-0000-0000-0000-0000000000e1', '00000000-0000-0000-0000-00000000000b');
insert into public.discussions (id, author_id, title, body, category, upvoter_ids) values
  ('00000000-0000-0000-0000-0000000000d1', '00000000-0000-0000-0000-00000000000a', 'Disc one', 'body', 'Campus Life',
   array['00000000-0000-0000-0000-00000000000b'::uuid]);
insert into public.projects (id, owner_id, title, description, domain, team_size) values
  ('00000000-0000-0000-0000-0000000000a1', '00000000-0000-0000-0000-00000000000a', 'Proj one', 'desc', 'Web Development', 2);
