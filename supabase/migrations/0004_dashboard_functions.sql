-- 0004_dashboard_functions.sql
-- Read-only aggregate functions for the dashboard. security invoker => RLS applies to the caller.
-- "Today" always comes from public.today_wib(), never current_date (UTC).

create or replace function public.dashboard_summary(p_from date, p_to date)
returns table (activities_count bigint, open_issues bigint, resolved_issues bigint, coordinations_count bigint)
language sql
stable
security invoker
set search_path = ''
as $$
  select
    (select count(*) from public.work_logs where log_date between p_from and p_to),
    (select count(*) from public.issues where status <> 'resolved'),
    (select count(*) from public.issues where status = 'resolved' and resolved_date between p_from and p_to),
    (select count(*) from public.coordinations where coord_date between p_from and p_to)
$$;

-- One row per day in the range (zero when nothing was logged) so the bar chart has no gaps. Range capped at 400 days.
create or replace function public.activities_per_day(p_from date, p_to date)
returns table (day date, total bigint)
language sql
stable
security invoker
set search_path = ''
as $$
  select g.day::date as day, count(w.id) as total
  from generate_series(p_from, least(p_to, p_from + 400), interval '1 day') as g(day)
  left join public.work_logs w on w.log_date = g.day::date
  group by g.day
  order by g.day
$$;

create or replace function public.activities_by_unit(p_from date, p_to date)
returns table (unit_name text, total bigint)
language sql
stable
security invoker
set search_path = ''
as $$
  select u.name as unit_name, count(*) as total
  from public.work_logs w
  join public.units u on u.id = w.unit_id
  where w.log_date between p_from and p_to
  group by u.name
  order by total desc, u.name
$$;

create or replace function public.activities_by_area(p_from date, p_to date)
returns table (area text, total bigint)
language sql
stable
security invoker
set search_path = ''
as $$
  select coalesce(m.area, 'Tanpa menu') as area, count(*) as total
  from public.work_logs w
  left join public.menu_refs m on m.id = w.menu_ref_id
  where w.log_date between p_from and p_to
  group by coalesce(m.area, 'Tanpa menu')
  order by total desc, area
$$;

create or replace function public.activities_by_category(p_from date, p_to date)
returns table (category_name text, color text, total bigint)
language sql
stable
security invoker
set search_path = ''
as $$
  select c.name as category_name, c.color, count(*) as total
  from public.work_logs w
  join public.activity_categories c on c.id = w.category_id
  where w.log_date between p_from and p_to
  group by c.name, c.color
  order by total desc, c.name
$$;

create or replace function public.issues_by_status()
returns table (status public.issue_status, total bigint)
language sql
stable
security invoker
set search_path = ''
as $$
  select i.status, count(*) as total
  from public.issues i
  group by i.status
$$;

create or replace function public.open_issues_aging(p_limit int default 10)
returns table (id uuid, code text, summary text, status public.issue_status, priority public.priority_level, reported_date date, age_days int)
language sql
stable
security invoker
set search_path = ''
as $$
  select i.id, i.code, i.summary, i.status, i.priority, i.reported_date, (public.today_wib() - i.reported_date) as age_days
  from public.issues i
  where i.status <> 'resolved'
  order by i.reported_date asc
  limit p_limit
$$;

-- Lightweight ping used by the keep-alive job so a free Supabase project does not get paused.
create or replace function public.health_ping()
returns timestamptz
language sql
stable
security invoker
set search_path = ''
as $$
  select now()
$$;

-- Execute privileges: closed by default (0002), opened here explicitly.
revoke execute on function
  public.dashboard_summary(date, date), public.activities_per_day(date, date), public.activities_by_unit(date, date),
  public.activities_by_area(date, date), public.activities_by_category(date, date), public.issues_by_status(),
  public.open_issues_aging(int), public.health_ping()
from public, anon;
grant execute on function
  public.dashboard_summary(date, date), public.activities_per_day(date, date), public.activities_by_unit(date, date),
  public.activities_by_area(date, date), public.activities_by_category(date, date), public.issues_by_status(),
  public.open_issues_aging(int)
to authenticated;
grant execute on function public.health_ping() to anon, authenticated;
