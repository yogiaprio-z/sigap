-- 0005_demo_mode.sql
-- Read-only demo accounts. A profile with is_demo = true can read what its role can read, but every write is refused by the database.
-- Safe to apply on the production project: no profile is a demo account until you flag one by hand (see docs/12-DEMO-MODE.md).
-- Never create demo users in a project that holds real data: the demo programmer can read ALL issues.
-- Every table added by a LATER migration that users can write to must get the same three demo_block_* policies (rules/03).

alter table public.profiles add column is_demo boolean not null default false;

-- authenticated can update only full_name and job_title (0002), so a user cannot flip is_demo on their own row.

create or replace function public.is_demo_user()
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select coalesce((select is_demo from public.profiles where id = (select auth.uid())), false)
$$;

revoke execute on function public.is_demo_user() from public, anon;
grant execute on function public.is_demo_user() to authenticated;

-- Restrictive policies are AND-ed with the existing permissive ones, so they only ever remove access.
do $$
declare
  t text;
begin
  foreach t in array array[
    'profiles', 'units', 'activity_categories', 'issues', 'issue_events',
    'work_logs', 'coordinations', 'module_analyses', 'attachments', 'tasks', 'notes'
  ]
  loop
    execute format(
      'create policy demo_block_insert on public.%I as restrictive for insert to authenticated
         with check (not (select public.is_demo_user()))', t);
    execute format(
      'create policy demo_block_update on public.%I as restrictive for update to authenticated
         using (not (select public.is_demo_user())) with check (not (select public.is_demo_user()))', t);
    execute format(
      'create policy demo_block_delete on public.%I as restrictive for delete to authenticated
         using (not (select public.is_demo_user()))', t);
  end loop;
end
$$;

-- Storage: demo accounts cannot upload or delete files.
create policy demo_block_objects_insert on storage.objects as restrictive for insert to authenticated
  with check (not (select public.is_demo_user()));
create policy demo_block_objects_update on storage.objects as restrictive for update to authenticated
  using (not (select public.is_demo_user())) with check (not (select public.is_demo_user()));
create policy demo_block_objects_delete on storage.objects as restrictive for delete to authenticated
  using (not (select public.is_demo_user()));
