-- 0006_issue_reads_attention.sql
-- Read markers for issues (who has seen which issue, so replies can be flagged as new) and the dashboard
-- "needs attention" counts. Used by tasks T34 and T35 (docs/10). Safe to apply with the others.

create table public.issue_reads (
  issue_id uuid not null references public.issues (id) on delete cascade,
  user_id uuid not null default auth.uid() references public.profiles (id) on delete cascade,
  last_read_at timestamptz not null default now(),
  primary key (issue_id, user_id)
);

create index issue_reads_user_idx on public.issue_reads (user_id);

grant select, insert, update, delete on public.issue_reads to authenticated;
revoke all on public.issue_reads from anon;
alter table public.issue_reads enable row level security;

-- Each user manages only their own markers, and only for issues they are allowed to see (RLS on issues applies in the subquery).
create policy issue_reads_own_all on public.issue_reads for all to authenticated
  using (user_id = (select auth.uid()))
  with check (
    user_id = (select auth.uid())
    and exists (select 1 from public.issues i where i.id = issue_reads.issue_id)
  );

-- Demo accounts stay read-only (same pattern as 0005).
create policy demo_block_insert on public.issue_reads as restrictive for insert to authenticated
  with check (not (select public.is_demo_user()));
create policy demo_block_update on public.issue_reads as restrictive for update to authenticated
  using (not (select public.is_demo_user())) with check (not (select public.is_demo_user()));
create policy demo_block_delete on public.issue_reads as restrictive for delete to authenticated
  using (not (select public.is_demo_user()));

-- One row per visible issue: how many programmer replies it has, when the last one arrived, and when the caller last opened it.
create or replace function public.issue_activity()
returns table (issue_id uuid, reply_count bigint, last_reply_at timestamptz, last_read_at timestamptz)
language sql
stable
security invoker
set search_path = ''
as $$
  select
    i.id,
    count(e.id) filter (where e.event_type = 'programmer_reply'),
    max(e.created_at) filter (where e.event_type = 'programmer_reply'),
    r.last_read_at
  from public.issues i
  left join public.issue_events e on e.issue_id = i.id
  left join public.issue_reads r on r.issue_id = i.id and r.user_id = (select auth.uid())
  group by i.id, r.last_read_at
$$;

-- Counts for the dashboard "Perlu perhatian" panel. An issue is stale when it is not resolved, not being
-- monitored (monitoring is passive on purpose) and has had no activity for p_stale_days days.
create or replace function public.attention_summary(p_stale_days int default 7)
returns table (overdue_tasks bigint, overdue_followups bigint, stale_issues bigint, logs_today bigint)
language sql
stable
security invoker
set search_path = ''
as $$
  select
    (select count(*) from public.tasks where status <> 'done' and due_date < public.today_wib()),
    (select count(*) from public.issues where status <> 'resolved' and next_action_date < public.today_wib()),
    (select count(*) from public.issues
       where status not in ('resolved', 'monitoring') and updated_at < now() - make_interval(days => p_stale_days)),
    (select count(*) from public.work_logs where log_date = public.today_wib())
$$;

revoke execute on function public.issue_activity(), public.attention_summary(int) from public, anon;
grant execute on function public.issue_activity(), public.attention_summary(int) to authenticated;
