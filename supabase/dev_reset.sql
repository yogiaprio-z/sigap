-- dev_reset.sql
-- ONLY for a project that has NO real data yet (for example you ran an older version of these migrations while testing).
-- It removes everything created by migrations 0001-0006 so you can run the current migrations from scratch.
-- It does NOT touch auth.users. DO NOT run this on a project that holds real work data: it deletes all of it,
-- and uploaded photos should be removed in Supabase > Storage first (storage objects are not deleted by SQL here).

drop trigger if exists on_auth_user_created on auth.users;

drop policy if exists attachments_objects_owner_select on storage.objects;
drop policy if exists attachments_objects_owner_insert on storage.objects;
drop policy if exists attachments_objects_owner_delete on storage.objects;
drop policy if exists attachments_objects_programmer_select on storage.objects;
drop policy if exists demo_block_objects_insert on storage.objects;
drop policy if exists demo_block_objects_update on storage.objects;
drop policy if exists demo_block_objects_delete on storage.objects;

drop table if exists
  public.issue_reads, public.attachments, public.issue_events, public.work_logs, public.coordinations,
  public.module_analyses, public.tasks, public.notes, public.issues, public.menu_refs,
  public.activity_categories, public.units, public.profiles
cascade;

drop function if exists public.issue_activity(), public.attention_summary(int);
drop function if exists
  public.dashboard_summary(date, date), public.activities_per_day(date, date), public.activities_by_unit(date, date),
  public.activities_by_area(date, date), public.activities_by_category(date, date), public.issues_by_status(),
  public.open_issues_aging(int), public.health_ping(), public.is_demo_user(), public.current_user_role(),
  public.today_wib(), public.set_updated_at(), public.handle_new_user(), public.issues_set_resolved_date(),
  public.tasks_set_completed_at(), public.touch_issue_on_event();

drop sequence if exists public.issue_code_seq;
drop type if exists public.user_role, public.work_log_status, public.issue_status, public.priority_level, public.task_status, public.issue_event_type;

delete from storage.buckets where id = 'attachments';
