-- REBUILT Admin System Migration
-- Run AFTER supabase/schema.sql and supabase/migrations/0002_backend_upgrade.sql.
-- Safe to re-run.

-- 1. Profile blocking flag & helper
alter table public.profiles
  add column if not exists is_blocked boolean not null default false;

create or replace function public.is_not_blocked()
returns boolean language sql stable security definer set search_path = public as $$
  select exists (
    select 1 from public.profiles p
    where p.id = auth.uid() and coalesce(p.is_blocked, false) = false
  );
$$;

-- Prevent non-admins from changing their own role or is_blocked flag
create or replace function public.guard_profile_admin_fields()
returns trigger language plpgsql security definer set search_path = public as $$
begin
  if not public.is_admin() then
    new.role := old.role;
    new.is_blocked := old.is_blocked;
  end if;
  return new;
end $$;

drop trigger if exists trg_guard_profile_admin_fields on public.profiles;
create trigger trg_guard_profile_admin_fields
  before update on public.profiles
  for each row execute function public.guard_profile_admin_fields();

-- Allow admins to update any profile (e.g. block/unblock)
drop policy if exists "Admins can update any profile" on public.profiles;
create policy "Admins can update any profile"
  on public.profiles for update
  using (public.is_admin())
  with check (public.is_admin());

-- 2. Content moderation (is_hidden)
alter table public.ideas add column if not exists is_hidden boolean not null default false;
alter table public.projects add column if not exists is_hidden boolean not null default false;
alter table public.event_experiences add column if not exists is_hidden boolean not null default false;
alter table public.discussions add column if not exists is_hidden boolean not null default false;
alter table public.comments add column if not exists is_hidden boolean not null default false;

-- Enforce non-blocked check on content/comment creation & admin full moderation
do $$
declare
  tbl text;
begin
  foreach tbl in array array['ideas', 'projects', 'event_experiences', 'discussions', 'comments'] loop
    execute format('drop policy if exists "Blocked users cannot insert %1$s" on public.%1$s', tbl);
    execute format(
      'create policy "Blocked users cannot insert %1$s" on public.%1$s as restrictive for insert with check (public.is_not_blocked())',
      tbl
    );
    execute format('drop policy if exists "Admins can manage %1$s" on public.%1$s', tbl);
    execute format(
      'create policy "Admins can manage %1$s" on public.%1$s for all using (public.is_admin()) with check (public.is_admin())',
      tbl
    );
  end loop;
end $$;

-- 3. Clubs admin CRUD policies
drop policy if exists "Admins can manage clubs" on public.clubs;
create policy "Admins can manage clubs"
  on public.clubs for all
  using (public.is_admin())
  with check (public.is_admin());

-- 4. Reports table
create table if not exists public.reports (
  id uuid primary key default gen_random_uuid(),
  reporter_id uuid not null references public.profiles(id) on delete cascade,
  target_type text not null check (target_type in ('idea', 'project', 'experience', 'discussion', 'comment')),
  target_id uuid not null,
  reason text not null check (char_length(reason) between 3 and 500),
  status text not null default 'Pending' check (status in ('Pending', 'Dismissed', 'Removed')),
  reviewed_by uuid references public.profiles(id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index if not exists idx_reports_status on public.reports (status, created_at desc);

alter table public.reports enable row level security;

drop policy if exists "Users can create reports" on public.reports;
create policy "Users can create reports"
  on public.reports for insert
  with check (auth.uid() = reporter_id and public.is_not_blocked());

drop policy if exists "Users can view own reports or admin all" on public.reports;
create policy "Users can view own reports or admin all"
  on public.reports for select
  using (auth.uid() = reporter_id or public.is_admin());

drop policy if exists "Admins can update reports" on public.reports;
create policy "Admins can update reports"
  on public.reports for update
  using (public.is_admin())
  with check (public.is_admin());

drop policy if exists "Admins can delete reports" on public.reports;
create policy "Admins can delete reports"
  on public.reports for delete
  using (public.is_admin());

drop trigger if exists trg_reports_updated_at on public.reports;
create trigger trg_reports_updated_at
  before update on public.reports
  for each row execute function public.touch_updated_at();

-- 5. Announcements table
create table if not exists public.announcements (
  id uuid primary key default gen_random_uuid(),
  author_id uuid references public.profiles(id) on delete set null,
  title text not null check (char_length(title) between 2 and 160),
  body text not null check (char_length(body) between 2 and 2000),
  is_active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

alter table public.announcements enable row level security;

drop policy if exists "Anyone can read active announcements" on public.announcements;
create policy "Anyone can read active announcements"
  on public.announcements for select
  using (is_active = true or public.is_admin());

drop policy if exists "Admins can manage announcements" on public.announcements;
create policy "Admins can manage announcements"
  on public.announcements for all
  using (public.is_admin())
  with check (public.is_admin());

drop trigger if exists trg_announcements_updated_at on public.announcements;
create trigger trg_announcements_updated_at
  before update on public.announcements
  for each row execute function public.touch_updated_at();
