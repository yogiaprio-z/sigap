-- 0002_rls.sql
-- Grants, helper function, Row Level Security.
-- Model: operator owns and edits their own rows. programmer can only read issues and reply on them.
-- To make a user a programmer (run once in SQL editor):
--   update public.profiles set role = 'programmer' where id = '<auth user uuid>';

grant usage on schema public to authenticated;
revoke all on all tables in schema public from anon;
grant select, insert, update, delete on all tables in schema public to authenticated;
revoke all on all sequences in schema public from anon;
grant usage, select on all sequences in schema public to authenticated;

-- Functions are executable by PUBLIC (and, on Supabase, by anon) unless revoked. Close that, then open only what is needed.
-- Rule for every later migration that adds a function or table: do the same explicitly (rules/03-database-supabase.md).
revoke execute on all functions in schema public from public, anon;
grant execute on function public.today_wib() to authenticated;

-- Users may change only their display fields, never their role.
revoke update on public.profiles from authenticated;
grant update (full_name, job_title) on public.profiles to authenticated;

create or replace function public.current_user_role()
returns public.user_role
language sql
stable
security definer
set search_path = ''
as $$
  select role from public.profiles where id = (select auth.uid())
$$;

revoke execute on function public.current_user_role() from public, anon;
grant execute on function public.current_user_role() to authenticated;

alter table public.profiles enable row level security;
alter table public.units enable row level security;
alter table public.menu_refs enable row level security;
alter table public.activity_categories enable row level security;
alter table public.issues enable row level security;
alter table public.issue_events enable row level security;
alter table public.work_logs enable row level security;
alter table public.coordinations enable row level security;
alter table public.module_analyses enable row level security;
alter table public.attachments enable row level security;
alter table public.tasks enable row level security;
alter table public.notes enable row level security;

-- profiles: any signed-in user can read profiles (names shown in timelines); update own display fields only.
create policy profiles_select on public.profiles for select to authenticated using (true);
create policy profiles_update_own on public.profiles for update to authenticated
  using (id = (select auth.uid())) with check (id = (select auth.uid()));

-- reference data: readable by everyone signed in.
create policy units_select on public.units for select to authenticated using (true);
create policy menu_refs_select on public.menu_refs for select to authenticated using (true);
create policy activity_categories_select on public.activity_categories for select to authenticated using (true);

-- units and categories: operator may add / edit / delete. menu_refs is read-only (changed by migration).
create policy units_operator_write on public.units for all to authenticated
  using ((select public.current_user_role()) = 'operator')
  with check ((select public.current_user_role()) = 'operator');
create policy activity_categories_operator_write on public.activity_categories for all to authenticated
  using ((select public.current_user_role()) = 'operator')
  with check ((select public.current_user_role()) = 'operator');

-- work_logs: operator, own rows only.
create policy work_logs_operator_all on public.work_logs for all to authenticated
  using (created_by = (select auth.uid()) and (select public.current_user_role()) = 'operator')
  with check (created_by = (select auth.uid()) and (select public.current_user_role()) = 'operator');

-- coordinations: operator, own rows only.
create policy coordinations_operator_all on public.coordinations for all to authenticated
  using (created_by = (select auth.uid()) and (select public.current_user_role()) = 'operator')
  with check (created_by = (select auth.uid()) and (select public.current_user_role()) = 'operator');

-- module_analyses: operator, own rows only.
create policy module_analyses_operator_all on public.module_analyses for all to authenticated
  using (created_by = (select auth.uid()) and (select public.current_user_role()) = 'operator')
  with check (created_by = (select auth.uid()) and (select public.current_user_role()) = 'operator');

-- tasks: operator, own rows only.
create policy tasks_operator_all on public.tasks for all to authenticated
  using (created_by = (select auth.uid()) and (select public.current_user_role()) = 'operator')
  with check (created_by = (select auth.uid()) and (select public.current_user_role()) = 'operator');

-- notes: operator, own rows only.
create policy notes_operator_all on public.notes for all to authenticated
  using (created_by = (select auth.uid()) and (select public.current_user_role()) = 'operator')
  with check (created_by = (select auth.uid()) and (select public.current_user_role()) = 'operator');

-- issues: operator full access to own rows; programmer read-only on all issues.
create policy issues_operator_all on public.issues for all to authenticated
  using (created_by = (select auth.uid()) and (select public.current_user_role()) = 'operator')
  with check (created_by = (select auth.uid()) and (select public.current_user_role()) = 'operator');
create policy issues_programmer_select on public.issues for select to authenticated
  using ((select public.current_user_role()) = 'programmer');

-- issue_events: append-only timeline (no update / delete policies on purpose).
create policy issue_events_operator_select on public.issue_events for select to authenticated
  using (
    (select public.current_user_role()) = 'operator'
    and exists (select 1 from public.issues i where i.id = issue_events.issue_id and i.created_by = (select auth.uid()))
  );
create policy issue_events_operator_insert on public.issue_events for insert to authenticated
  with check (
    created_by = (select auth.uid())
    and (select public.current_user_role()) = 'operator'
    and event_type <> 'programmer_reply'
    and exists (select 1 from public.issues i where i.id = issue_events.issue_id and i.created_by = (select auth.uid()))
  );
create policy issue_events_programmer_select on public.issue_events for select to authenticated
  using ((select public.current_user_role()) = 'programmer');
create policy issue_events_programmer_insert on public.issue_events for insert to authenticated
  with check (
    created_by = (select auth.uid())
    and (select public.current_user_role()) = 'programmer'
    and event_type = 'programmer_reply'
  );

-- attachments: operator own rows; programmer may read only attachments that belong to an issue.
create policy attachments_operator_all on public.attachments for all to authenticated
  using (created_by = (select auth.uid()) and (select public.current_user_role()) = 'operator')
  with check (created_by = (select auth.uid()) and (select public.current_user_role()) = 'operator');
create policy attachments_programmer_select on public.attachments for select to authenticated
  using ((select public.current_user_role()) = 'programmer' and issue_id is not null);
