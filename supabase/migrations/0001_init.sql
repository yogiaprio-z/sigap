-- 0001_init.sql
-- Core schema: enums, helper functions, tables, indexes, triggers.
-- Run order: 0001 -> 0002 -> 0003 -> 0004 -> 0005 -> 0006 -> seed/01 -> seed/02
-- Rule: never edit this file after it has been applied. Add a new migration instead.
-- SQL style: docs/05-CODING-STANDARDS.md section "SQL style".

-- ENUMS -----------------------------------------------------------------
-- Values are English snake_case. Indonesian labels live in src/lib/labels.ts (docs/04).
create type public.user_role as enum ('operator', 'programmer');
create type public.work_log_status as enum ('done', 'in_progress', 'waiting', 'forwarded', 'discontinued');
create type public.issue_status as enum ('open', 'in_progress', 'waiting_user', 'escalated', 'monitoring', 'resolved');
create type public.priority_level as enum ('low', 'medium', 'high');
create type public.task_status as enum ('todo', 'in_progress', 'done');
create type public.issue_event_type as enum ('note', 'status_change', 'escalation', 'programmer_reply');

-- SHARED FUNCTIONS ------------------------------------------------------
create or replace function public.set_updated_at()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

-- "Today" in WIB. The database runs in UTC, so current_date is wrong between 00:00 and 07:00 WIB.
create or replace function public.today_wib()
returns date
language sql
stable
set search_path = ''
as $$
  select (now() at time zone 'Asia/Jakarta')::date
$$;

create sequence public.issue_code_seq;

-- TABLES ----------------------------------------------------------------
create table public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  full_name text not null default '' check (char_length(full_name) <= 100),
  job_title text check (char_length(job_title) <= 100),
  role public.user_role not null default 'operator',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.units (
  id uuid primary key default gen_random_uuid(),
  name text not null unique check (char_length(name) between 2 and 100),
  created_at timestamptz not null default now()
);

create table public.menu_refs (
  id uuid primary key default gen_random_uuid(),
  area text not null,
  menu text not null,
  label text not null unique,
  note text,
  created_at timestamptz not null default now()
);

create table public.activity_categories (
  id uuid primary key default gen_random_uuid(),
  name text not null unique check (char_length(name) between 2 and 100),
  color text not null default '#4b5563' check (color ~ '^#[0-9a-fA-F]{6}$'),
  sort_order int not null default 0,
  created_at timestamptz not null default now()
);

create table public.issues (
  id uuid primary key default gen_random_uuid(),
  code text not null unique default (
    'ISS-' || to_char(public.today_wib(), 'YYYY') || '-' || lpad(nextval('public.issue_code_seq')::text, 4, '0')
  ),
  reported_date date not null default public.today_wib(),
  unit_id uuid not null references public.units (id),
  menu_ref_id uuid references public.menu_refs (id),
  reporter text check (char_length(reporter) <= 200),
  summary text not null check (char_length(summary) between 1 and 5000),
  priority public.priority_level not null default 'medium',
  impact_note text check (char_length(impact_note) <= 5000),
  initial_check text check (char_length(initial_check) <= 5000),
  workaround text check (char_length(workaround) <= 5000),
  status public.issue_status not null default 'open',
  escalated_to text check (char_length(escalated_to) <= 200),
  pic text check (char_length(pic) <= 200),
  next_action_date date,
  resolved_date date,
  mp_reference text check (char_length(mp_reference) <= 200),
  final_note text check (char_length(final_note) <= 5000),
  created_by uuid not null default auth.uid() references public.profiles (id),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint issues_resolved_date_consistency check ((status = 'resolved') = (resolved_date is not null)),
  constraint issues_escalated_requires_target check (status <> 'escalated' or escalated_to is not null)
);

create table public.issue_events (
  id uuid primary key default gen_random_uuid(),
  issue_id uuid not null references public.issues (id) on delete cascade,
  event_type public.issue_event_type not null,
  body text not null check (char_length(body) between 1 and 5000),
  created_by uuid not null default auth.uid() references public.profiles (id),
  created_at timestamptz not null default now()
);

create table public.work_logs (
  id uuid primary key default gen_random_uuid(),
  log_date date not null,
  start_time time,
  end_time time,
  unit_id uuid not null references public.units (id),
  menu_ref_id uuid references public.menu_refs (id),
  category_id uuid not null references public.activity_categories (id),
  description text not null check (char_length(description) between 1 and 5000),
  result text check (char_length(result) <= 5000),
  obstacle text check (char_length(obstacle) <= 5000),
  follow_up text check (char_length(follow_up) <= 5000),
  coordinated_with text check (char_length(coordinated_with) <= 200),
  mp_reference text check (char_length(mp_reference) <= 200),
  status public.work_log_status not null default 'done',
  notes text check (char_length(notes) <= 5000),
  issue_id uuid references public.issues (id) on delete set null,
  created_by uuid not null default auth.uid() references public.profiles (id),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint work_logs_time_order check (start_time is null or end_time is null or end_time >= start_time)
);

create table public.coordinations (
  id uuid primary key default gen_random_uuid(),
  coord_date date not null,
  coord_time time,
  with_whom text not null check (char_length(with_whom) between 1 and 200),
  role_team text check (char_length(role_team) <= 200),
  medium text check (char_length(medium) <= 100),
  topic text not null check (char_length(topic) between 1 and 5000),
  info_given text check (char_length(info_given) <= 5000),
  agreement text check (char_length(agreement) <= 5000),
  pic_deadline text check (char_length(pic_deadline) <= 500),
  follow_up_status text check (char_length(follow_up_status) <= 200),
  mp_reference text check (char_length(mp_reference) <= 200),
  issue_id uuid references public.issues (id) on delete set null,
  created_by uuid not null default auth.uid() references public.profiles (id),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.module_analyses (
  id uuid primary key default gen_random_uuid(),
  analysis_date date not null,
  module_area text not null check (char_length(module_area) between 1 and 200),
  submodule text check (char_length(submodule) <= 200),
  unit_user text check (char_length(unit_user) <= 200),
  scenario text check (char_length(scenario) <= 5000),
  user_need text check (char_length(user_need) <= 5000),
  prerequisites text check (char_length(prerequisites) <= 5000),
  test_steps text check (char_length(test_steps) <= 5000),
  expected_result text check (char_length(expected_result) <= 5000),
  observed_result text check (char_length(observed_result) <= 5000),
  gap_risk text check (char_length(gap_risk) <= 5000),
  recommendation text check (char_length(recommendation) <= 5000),
  confirmed_by text check (char_length(confirmed_by) <= 200),
  analysis_status text check (char_length(analysis_status) <= 200),
  mp_reference text check (char_length(mp_reference) <= 200),
  created_by uuid not null default auth.uid() references public.profiles (id),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.attachments (
  id uuid primary key default gen_random_uuid(),
  work_log_id uuid references public.work_logs (id) on delete cascade,
  issue_id uuid references public.issues (id) on delete cascade,
  coordination_id uuid references public.coordinations (id) on delete cascade,
  module_analysis_id uuid references public.module_analyses (id) on delete cascade,
  storage_path text not null unique,
  caption text check (char_length(caption) <= 150),
  mime_type text not null check (mime_type in ('image/jpeg', 'image/png', 'image/webp')),
  size_bytes int not null check (size_bytes > 0),
  width int check (width > 0),
  height int check (height > 0),
  created_by uuid not null default auth.uid() references public.profiles (id),
  created_at timestamptz not null default now(),
  constraint attachments_single_parent check (num_nonnulls(work_log_id, issue_id, coordination_id, module_analysis_id) = 1)
);

create table public.tasks (
  id uuid primary key default gen_random_uuid(),
  title text not null check (char_length(title) between 1 and 200),
  description text check (char_length(description) <= 5000),
  priority public.priority_level not null default 'medium',
  status public.task_status not null default 'todo',
  due_date date,
  issue_id uuid references public.issues (id) on delete set null,
  completed_at timestamptz,
  created_by uuid not null default auth.uid() references public.profiles (id),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint tasks_completed_at_consistency check ((status = 'done') = (completed_at is not null))
);

create table public.notes (
  id uuid primary key default gen_random_uuid(),
  title text not null check (char_length(title) between 1 and 200),
  content text not null default '' check (char_length(content) <= 20000),
  tags text[] not null default '{}',
  is_pinned boolean not null default false,
  created_by uuid not null default auth.uid() references public.profiles (id),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- INDEXES ---------------------------------------------------------------
create index menu_refs_area_idx on public.menu_refs (area);
create index issues_status_reported_idx on public.issues (status, reported_date desc);
create index issues_reported_date_idx on public.issues (reported_date desc);
create index issues_created_by_idx on public.issues (created_by);
create index issues_unit_idx on public.issues (unit_id);
create index issues_next_action_idx on public.issues (next_action_date) where next_action_date is not null;
create index issue_events_issue_idx on public.issue_events (issue_id, created_at);
create index work_logs_date_idx on public.work_logs (log_date desc);
create index work_logs_owner_date_idx on public.work_logs (created_by, log_date desc);
create index work_logs_unit_idx on public.work_logs (unit_id);
create index work_logs_menu_idx on public.work_logs (menu_ref_id);
create index work_logs_category_idx on public.work_logs (category_id);
create index work_logs_issue_idx on public.work_logs (issue_id);
create index coordinations_date_idx on public.coordinations (coord_date desc);
create index coordinations_created_by_idx on public.coordinations (created_by);
create index coordinations_issue_idx on public.coordinations (issue_id);
create index module_analyses_date_idx on public.module_analyses (analysis_date desc);
create index module_analyses_created_by_idx on public.module_analyses (created_by);
create index attachments_work_log_idx on public.attachments (work_log_id);
create index attachments_issue_idx on public.attachments (issue_id);
create index attachments_coordination_idx on public.attachments (coordination_id);
create index attachments_module_analysis_idx on public.attachments (module_analysis_id);
create index attachments_created_by_idx on public.attachments (created_by);
create index tasks_status_idx on public.tasks (status);
create index tasks_due_date_idx on public.tasks (due_date);
create index tasks_created_by_idx on public.tasks (created_by);
create index tasks_issue_idx on public.tasks (issue_id);
create index notes_created_by_idx on public.notes (created_by);
create index notes_tags_idx on public.notes using gin (tags);

-- TRIGGERS --------------------------------------------------------------
create trigger set_updated_at before update on public.profiles for each row execute function public.set_updated_at();
create trigger set_updated_at before update on public.issues for each row execute function public.set_updated_at();
create trigger set_updated_at before update on public.work_logs for each row execute function public.set_updated_at();
create trigger set_updated_at before update on public.coordinations for each row execute function public.set_updated_at();
create trigger set_updated_at before update on public.module_analyses for each row execute function public.set_updated_at();
create trigger set_updated_at before update on public.tasks for each row execute function public.set_updated_at();
create trigger set_updated_at before update on public.notes for each row execute function public.set_updated_at();

-- resolved_date follows status: filled with today (WIB) when an issue becomes resolved, cleared otherwise.
create or replace function public.issues_set_resolved_date()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  if new.status = 'resolved' then
    new.resolved_date = coalesce(new.resolved_date, public.today_wib());
  else
    new.resolved_date = null;
  end if;
  return new;
end;
$$;

create trigger issues_set_resolved_date before insert or update on public.issues
for each row execute function public.issues_set_resolved_date();

-- completed_at follows status: filled when a task becomes done, cleared otherwise.
create or replace function public.tasks_set_completed_at()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  if new.status = 'done' then
    new.completed_at = coalesce(new.completed_at, now());
  else
    new.completed_at = null;
  end if;
  return new;
end;
$$;

create trigger tasks_set_completed_at before insert or update on public.tasks
for each row execute function public.tasks_set_completed_at();

-- An issue's updated_at means "last activity": any new timeline event refreshes it.
-- security definer because a programmer reply must refresh an issue the programmer cannot update.
create or replace function public.touch_issue_on_event()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  update public.issues set updated_at = now() where id = new.issue_id;
  return new;
end;
$$;

create trigger touch_issue_on_event after insert on public.issue_events
for each row execute function public.touch_issue_on_event();

-- A profile row is created automatically for every new auth user (role defaults to 'operator').
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  insert into public.profiles (id, full_name)
  values (new.id, coalesce(new.raw_user_meta_data ->> 'full_name', ''));
  return new;
end;
$$;

create trigger on_auth_user_created
after insert on auth.users
for each row execute function public.handle_new_user();
