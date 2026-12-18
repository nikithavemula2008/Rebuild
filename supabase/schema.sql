-- CampusConnect PostgreSQL / Supabase Schema
-- Entities: users (auth.users), profiles, clubs, club_members, events,
-- ideas, idea_votes, projects, project_members, project_join_requests,
-- event_experiences, discussions, comments, bookmarks, notifications

create extension if not exists "pgcrypto";

-- 1. PROFILES (1:1 with auth.users)
create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  email text unique not null,
  full_name text not null,
  avatar_url text,
  department text not null default 'Computer Science & Engineering',
  academic_year text not null default '3rd Year',
  bio text default '',
  skills text[] default '{}',
  interests text[] default '{}',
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
  accent_color text not null default '#4F46E5',
  founded_year int not null default 2020,
  activities text[] default '{}',
  meeting_schedule text,
  contact_email text,
  created_by uuid references public.profiles(id) on delete set null,
  created_at timestamptz not null default now()
);

-- 3. CLUB MEMBERS
create table if not exists public.club_members (
  id uuid primary key default gen_random_uuid(),
  club_id uuid not null references public.clubs(id) on delete cascade,
  user_id uuid not null references public.profiles(id) on delete cascade,
  member_role text not null default 'Member', -- e.g. 'President', 'Vice President', 'Tech Lead', 'Member'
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
  is_past boolean not null default false,
  registration_url text,
  created_at timestamptz not null default now()
);

-- 5. IDEAS & SUGGESTIONS
create table if not exists public.ideas (
  id uuid primary key default gen_random_uuid(),
  author_id uuid not null references public.profiles(id) on delete cascade,
  club_id uuid references public.clubs(id) on delete set null,
  title text not null,
  description text not null,
  category text not null,
  tags text[] default '{}',
  status text not null default 'Proposed' check (
    status in ('Proposed', 'Under Discussion', 'Under Review', 'Approved', 'Implemented')
  ),
  expected_impact text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- 6. IDEA VOTES (Duplicate vote prevention via unique constraint)
create table if not exists public.idea_votes (
  id uuid primary key default gen_random_uuid(),
  idea_id uuid not null references public.ideas(id) on delete cascade,
  user_id uuid not null references public.profiles(id) on delete cascade,
  created_at timestamptz not null default now(),
  unique (idea_id, user_id)
);

-- 7. PROJECTS
create table if not exists public.projects (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid not null references public.profiles(id) on delete cascade,
  club_id uuid references public.clubs(id) on delete set null,
  title text not null,
  description text not null,
  domain text not null,
  technologies text[] default '{}',
  required_skills text[] default '{}',
  team_size int not null check (team_size >= 2 and team_size <= 20),
  open_roles text[] default '{}',
  recruitment_status text not null default 'Recruiting' check (
    recruitment_status in ('Recruiting', 'In Progress', 'Team Full', 'Completed')
  ),
  timeline text,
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
  pitch text not null,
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
  title text not null,
  detailed_experience text not null,
  what_learned text not null,
  preparation_tips text not null,
  what_went_well text not null,
  what_could_improve text not null,
  advice_for_future text not null,
  attachments jsonb default '[]'::jsonb,
  tags text[] default '{}',
  upvoter_ids uuid[] default '{}',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- 11. DISCUSSIONS
create table if not exists public.discussions (
  id uuid primary key default gen_random_uuid(),
  author_id uuid not null references public.profiles(id) on delete cascade,
  club_id uuid references public.clubs(id) on delete set null,
  title text not null,
  body text not null,
  category text not null,
  tags text[] default '{}',
  is_resolved boolean not null default false,
  upvoter_ids uuid[] default '{}',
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
  body text not null,
  upvoter_ids uuid[] default '{}',
  created_at timestamptz not null default now()
);

-- 13. BOOKMARKS
create table if not exists public.bookmarks (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles(id) on delete cascade,
  target_type text not null check (target_type in ('idea', 'project', 'experience', 'discussion')),
  target_id uuid not null,
  created_at timestamptz not null default now(),
  unique (user_id, target_type, target_id)
);

-- 14. NOTIFICATIONS
create table if not exists public.notifications (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles(id) on delete cascade,
  title text not null,
  message text not null,
  link text not null,
  type text not null,
  is_read boolean not null default false,
  created_at timestamptz not null default now()
);

-- Indexes
create index if not exists idx_ideas_category_status on public.ideas (category, status);
create index if not exists idx_projects_domain_status on public.projects (domain, recruitment_status);
create index if not exists idx_experiences_category_date on public.event_experiences (event_category, event_date desc);
create index if not exists idx_discussions_category on public.discussions (category, created_at desc);
create index if not exists idx_comments_target on public.comments (target_type, target_id, created_at);
create index if not exists idx_bookmarks_user on public.bookmarks (user_id, target_type);
create index if not exists idx_notifications_user on public.notifications (user_id, is_read, created_at desc);

-- Enable Row Level Security
alter table public.profiles enable row level security;
alter table public.clubs enable row level security;
alter table public.club_members enable row level security;
alter table public.events enable row level security;
alter table public.ideas enable row level security;
alter table public.idea_votes enable row level security;
alter table public.projects enable row level security;
alter table public.project_members enable row level security;
alter table public.project_join_requests enable row level security;
alter table public.event_experiences enable row level security;
alter table public.discussions enable row level security;
alter table public.comments enable row level security;
alter table public.bookmarks enable row level security;
alter table public.notifications enable row level security;

-- Read access for campus community
create policy "Public read profiles" on public.profiles for select using (true);
create policy "Public read clubs" on public.clubs for select using (true);
create policy "Public read club_members" on public.club_members for select using (true);
create policy "Public read events" on public.events for select using (true);
create policy "Public read ideas" on public.ideas for select using (true);
create policy "Public read idea_votes" on public.idea_votes for select using (true);
create policy "Public read projects" on public.projects for select using (true);
create policy "Public read project_members" on public.project_members for select using (true);
create policy "Public read experiences" on public.event_experiences for select using (true);
create policy "Public read discussions" on public.discussions for select using (true);
create policy "Public read comments" on public.comments for select using (true);

-- Owner-scoped write policies
create policy "Users manage own profile" on public.profiles
  for all using (auth.uid() = id) with check (auth.uid() = id);

create policy "Authenticated users create ideas" on public.ideas
  for insert with check (auth.uid() = author_id);
create policy "Authors or club leads update ideas" on public.ideas
  for update using (
    auth.uid() = author_id
    or exists (
      select 1 from public.club_members cm
      where cm.club_id = ideas.club_id and cm.user_id = auth.uid() and cm.is_core_team = true
    )
  );
create policy "Authors delete own ideas" on public.ideas
  for delete using (auth.uid() = author_id);

create policy "Users manage own idea votes" on public.idea_votes
  for all using (auth.uid() = user_id) with check (auth.uid() = user_id);

create policy "Authenticated users create projects" on public.projects
  for insert with check (auth.uid() = owner_id);
create policy "Project owners update/delete projects" on public.projects
  for all using (auth.uid() = owner_id) with check (auth.uid() = owner_id);

create policy "Project owners manage members" on public.project_members
  for all using (
    exists (select 1 from public.projects p where p.id = project_id and p.owner_id = auth.uid())
  );

create policy "Applicants view own or project owners view requests" on public.project_join_requests
  for select using (
    auth.uid() = applicant_id
    or exists (select 1 from public.projects p where p.id = project_id and p.owner_id = auth.uid())
  );
create policy "Students submit join requests" on public.project_join_requests
  for insert with check (auth.uid() = applicant_id);
create policy "Project owners update join requests" on public.project_join_requests
  for update using (
    exists (select 1 from public.projects p where p.id = project_id and p.owner_id = auth.uid())
  );

create policy "Authors manage own experiences" on public.event_experiences
  for all using (auth.uid() = author_id) with check (auth.uid() = author_id);

create policy "Authors manage own discussions" on public.discussions
  for all using (auth.uid() = author_id) with check (auth.uid() = author_id);

create policy "Authors manage own comments" on public.comments
  for all using (auth.uid() = author_id) with check (auth.uid() = author_id);

create policy "Users manage own bookmarks" on public.bookmarks
  for all using (auth.uid() = user_id) with check (auth.uid() = user_id);

create policy "Users manage own notifications" on public.notifications
  for all using (auth.uid() = user_id) with check (auth.uid() = user_id);

