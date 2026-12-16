# 04 — Database

Source of truth for SQL: `supabase/migrations/*.sql`. This file explains it. If they differ, the migration wins and this file must be fixed in the same change.
Identifiers are English `snake_case` (tables plural, enum types singular, enum VALUES English). UI labels are Indonesian (see `lib/labels.ts`). SQL style: `docs/05-CODING-STANDARDS.md`, section "SQL style".

## Apply order (Supabase SQL Editor)
`0001_init.sql` -> `0002_rls.sql` -> `0003_storage.sql` -> `0004_dashboard_functions.sql` -> `0005_demo_mode.sql` -> `0006_issue_reads_attention.sql` -> `seed/01_units_categories.sql` -> `seed/02_menu_refs.sql`.
Only in a separate DEMO project, after creating the two demo users: `seed/03_demo_data.sql` (docs/12). Skip it for your own project.
Then create your user (Authentication > Users). The first user is an `operator` automatically. To make a user a programmer (later, when you have one): `update public.profiles set role = 'programmer' where id = '<uuid>';`
Then `npm run db:types`.

If you ran an OLDER version of these files while testing and have no real data: run `supabase/dev_reset.sql` first (read its header), then the order above. Never run it on a project that holds real data. From the moment real data exists, every change is a NEW migration file.

## ERD
```mermaid
erDiagram
  profiles ||--o{ work_logs : created_by
  profiles ||--o{ issues : created_by
  profiles ||--o{ issue_reads : user_id
  units ||--o{ work_logs : unit_id
  units ||--o{ issues : unit_id
  menu_refs ||--o{ work_logs : menu_ref_id
  menu_refs ||--o{ issues : menu_ref_id
  activity_categories ||--o{ work_logs : category_id
  issues ||--o{ work_logs : issue_id
  issues ||--o{ issue_events : issue_id
  issues ||--o{ issue_reads : issue_id
  issues ||--o{ coordinations : issue_id
  issues ||--o{ tasks : issue_id
  work_logs ||--o{ attachments : work_log_id
  issues ||--o{ attachments : issue_id
  coordinations ||--o{ attachments : coordination_id
  module_analyses ||--o{ attachments : module_analysis_id
```

## Tables
| Table | Purpose | Owner rows |
|---|---|---|
| `profiles` | 1:1 with `auth.users`; `full_name`, `job_title`, `role`, `is_demo` (default false, set only by SQL) | self |
| `units` | Hospital units (editable list) | shared |
| `menu_refs` | SIMRS menus (241 seeded), `area`, `menu`, `label` unique | shared, read-only |
| `activity_categories` | Activity categories with `color` (hex) for calendar/charts | shared |
| `work_logs` | Daily activity log | operator |
| `issues` | Issue to track and escalate. `code` auto: `ISS-YYYY-0001`. `updated_at` = last activity | operator (programmer read) |
| `issue_events` | Append-only timeline of an issue | operator + programmer |
| `issue_reads` | Which user last opened which issue (for "new reply" markers) | self |
| `coordinations` | Coordination log | operator |
| `module_analyses` | Module analysis notes | operator |
| `attachments` | Photo metadata; exactly one parent (log, issue, coordination or analysis) | operator (programmer read for issues) |
| `tasks` | To-do items | operator |
| `notes` | Notes with `tags text[]`, `is_pinned` | operator |

## Rules enforced by the database (the app must not duplicate them in a way that can disagree)
- **Time zone.** The database runs in UTC. `public.today_wib()` returns today in `Asia/Jakarta`; it is the default of `issues.reported_date`, the year of `issues.code`, and the "today" of every function. Never use `current_date` in SQL for business dates.
- `issues.resolved_date` is set by a trigger: filled with `today_wib()` when `status = 'resolved'` (an explicit value is kept), `null` otherwise. The app never sends it. A check constraint keeps `status = 'resolved'` and `resolved_date is not null` in sync both ways.
- `issues.status = 'escalated'` requires `escalated_to` (check constraint). The form requires it too.
- `tasks.completed_at` is set by a trigger when `status` becomes `done` and cleared otherwise. The app never sends it.
- `issues.updated_at` is refreshed by a trigger whenever an `issue_events` row is inserted. So `updated_at` means "last activity" (used for the stale list).
- `issue_code_seq` does not reset each year. Codes stay unique; the year is a prefix only. Gaps in the number sequence are normal.
- `work_logs.menu_ref_id` is nullable in DB (for imports) but REQUIRED by the form schema.
- Text caps: short text 200, long text 5000, notes content 20000. Zod schemas use the same caps. Where the DB minimum is 1 and the form minimum is 10 (`description`, `summary`), the form is stricter on purpose.
- `attachments` has exactly one parent (`attachments_single_parent`).

## Enums and Indonesian labels
| Enum | Value -> label |
|---|---|
| `work_log_status` | done -> Selesai; in_progress -> Dalam proses; waiting -> Menunggu; forwarded -> Diteruskan; discontinued -> Tidak dilanjutkan |
| `issue_status` | open -> Terbuka; in_progress -> Dalam proses; waiting_user -> Menunggu user; escalated -> Diteruskan / menunggu analisis; monitoring -> Dipantau; resolved -> Selesai |
| `priority_level` | low -> Rendah; medium -> Sedang; high -> Tinggi |
| `task_status` | todo -> Akan dikerjakan; in_progress -> Dikerjakan; done -> Selesai |
| `issue_event_type` | note -> Catatan; status_change -> Perubahan status; escalation -> Eskalasi; programmer_reply -> Balasan programmer |
| `user_role` | operator -> Operator; programmer -> Programmer |

Why normalised: the workbook's own statuses were free text ("Ditangani; perlu pemantauan", "Menunggu Analisis"). Extra wording goes into notes or `issue_events`. Why English values: one convention for all identifiers; Indonesian exists only in `labels.ts`.

## Column mapping to the Excel workbook
### Log Harian -> `work_logs`
| Excel header | Column |
|---|---|
| Tanggal | `log_date` |
| Hari | computed from `log_date` (not stored) |
| Jam Mulai / Jam Selesai | `start_time` / `end_time` (optional) |
| Unit/Instalasi | `unit_id` -> `units.name` |
| Modul / Menu SIMRS | `menu_ref_id` -> `menu_refs.label` |
| Kategori Aktivitas | `category_id` -> `activity_categories.name` |
| Uraian Aktivitas / Langkah | `description` |
| Hasil / Output | `result` |
| Kendala / Temuan | `obstacle` |
| Tindak Lanjut | `follow_up` |
| Koordinasi dengan | `coordinated_with` |
| Ref. MP / Tiket | `mp_reference` |
| Bukti / Dokumen | `attachments` (shown in "Lampiran Foto" sheet) |
| Status | `status` |
| Catatan / Pembelajaran | `notes` |

### Issue Tracker -> `issues`
Tgl Dilaporkan `reported_date` · No. Referensi `code` · Unit / Instalasi `unit_id` · Modul / Menu SIMRS `menu_ref_id` · Pelapor / User `reporter` · Ringkasan Kendala `summary` · Dampak / Prioritas `priority` + `impact_note` · Pemeriksaan Awal `initial_check` · Tindakan / Solusi Sementara `workaround` · Status `status` · Eskalasi ke `escalated_to` · PIC Tindak Lanjut `pic` · Tgl Selesai `resolved_date` · Ref. MP `mp_reference` · Hasil Akhir / Catatan `final_note`. (`next_action_date` has no column in the old workbook; it is not exported.)

### Koordinasi -> `coordinations`
Tanggal `coord_date` · Waktu `coord_time` · Dengan Siapa `with_whom` · Peran / Tim `role_team` · Media `medium` · Topik / Kebutuhan `topic` · Informasi yang Disampaikan `info_given` · Kesepakatan / Hasil `agreement` · PIC & Batas Waktu `pic_deadline` · Status / Tindak Lanjut `follow_up_status` · Ref. MP / Bukti `mp_reference` (+ attachments).

### Analisis Modul -> `module_analyses`
Tanggal `analysis_date` · Modul / Area `module_area` · Submodul / Menu `submodule` · Unit / User `unit_user` · Skenario / Proses Bisnis `scenario` · Kebutuhan / Tujuan User `user_need` · Prasyarat / Data Uji `prerequisites` · Langkah Pengujian / Analisis `test_steps` · Hasil yang Diharapkan `expected_result` · Hasil yang Diamati `observed_result` · Gap / Kendala / Risiko `gap_risk` · Rekomendasi / Tindak Lanjut `recommendation` · Dikonfirmasi oleh `confirmed_by` · Status Analisis `analysis_status` · Ref. MP / Dokumen `mp_reference`.

## Row Level Security matrix
| Table | operator | programmer |
|---|---|---|
| profiles | read all, update own `full_name`/`job_title` | same |
| units, activity_categories | read, insert, update, delete | read |
| menu_refs | read | read |
| work_logs, coordinations, module_analyses, tasks, notes | full, own rows | none |
| issues | full, own rows | read all |
| issue_events | read + insert (not `programmer_reply`) on own issues | read all + insert `programmer_reply` only |
| issue_reads | full, own rows, only for issues the user can see | same |
| attachments | full, own rows | read rows with `issue_id` not null |
| storage `attachments` bucket | read/insert/delete own folder `<uid>/...` | read files that belong to an issue attachment |

Nobody can update or delete `issue_events` (audit trail). The `anon` role has no table access and no execute on any function except `health_ping()`.

Demo accounts (`profiles.is_demo = true`): migration 0005 adds `restrictive` policies named `demo_block_insert/update/delete` on every table above (and `demo_block_objects_*` on `storage.objects`); 0006 adds the same three on `issue_reads`. They are AND-ed with the policies in this matrix, so a demo account reads exactly what its role reads and can write nothing. `is_demo_user()` is the helper; `is_demo` cannot be changed by users (column grants).

## Function privileges (important on Supabase)
By default Postgres lets PUBLIC (and Supabase, `anon`) execute every function. Migration 0002 revokes that, then each function is granted explicitly: helpers (`today_wib`, `current_user_role`, `is_demo_user`) and RPC functions to `authenticated`, `health_ping()` also to `anon`. Every future migration that adds a function does `revoke execute ... from public, anon; grant execute ... to authenticated;`; every new table gets `revoke all ... from anon`, an explicit `grant` to `authenticated`, RLS and policies (and the three `demo_block_*` policies if users can write to it).

## RPC functions
`is_demo_user()` (0005) · `dashboard_summary(p_from, p_to)` · `activities_per_day(p_from, p_to)` (one row per day, zeros included, max 400 days) · `activities_by_unit(p_from, p_to)` · `activities_by_area(p_from, p_to)` · `activities_by_category(p_from, p_to)` · `issues_by_status()` · `open_issues_aging(p_limit)` · `health_ping()` (0004) · `issue_activity()` (reply count, last reply time, caller's last read time, per visible issue) · `attention_summary(p_stale_days)` (overdue tasks, overdue follow-ups, stale issues, logs today) (0006).
All are `security invoker` (RLS applies) except `is_demo_user()`/`current_user_role()` helpers. Call with `supabase.rpc('name', { p_from, p_to })`. Stale issue = not `resolved`, not `monitoring`, `updated_at` older than `p_stale_days` days.

## PostgREST row limit
Supabase returns at most 1000 rows per request, silently. Any query that must return everything (Excel export, backup, import duplicate check) loops with `.range(from, to)` until a page is shorter than the page size. List screens use `.range()` with 20 per page and never need this.

## Storage convention
Bucket `attachments` (private, 2 MB max per file, jpeg/png/webp). Path: `<user_id>/<yyyy>/<mm>/<uuid>.<ext>`. The first segment must equal the uploader's uid or the policies reject it. There is no UPDATE policy: objects are never overwritten. Redact uploads a new object, points the `attachments` row at it, then deletes the old object (docs/06 F3). "Create issue from log" copies photos with `storage.copy` to a new path and inserts new `attachments` rows with `issue_id`.
Orphans: if a delete is interrupted, an object can exist without a row. The monthly check in docs/08 covers it; no automatic cleaner is built.

## Data notes (owner decisions, not changed by the agent)
- `menu_refs.area` keeps the workbook's spelling. Some areas look like variants of each other: `LAPORAN`, `LAPORAN REKAM MEDIS`, `LAPORAN FARMASI / INVENTARIS`, `LAPORAN (RADIOLOGI / REKAM MEDIS)`; `EMR`, `EMR (AKSES LAIN)`; `INVENTARIS`, `INVENTARIS (AKSES LAIN)`; `MASTER`, `DATA MASTER`; `REKAM MEDIS`. They make the dashboard "per modul/area" chart split. Whether to merge them depends on what they mean in the live SIMRS; decide yourself and do it with a new migration (an `update` of `area` and `label`), never by editing seed 02 after it was applied.
- Only the first letter of 10 all-lowercase menu names was capitalised in seed 02. Other casing is as in the workbook.
- Free-text columns `coordinations.medium`, `coordinations.follow_up_status`, `module_analyses.analysis_status` stay free text to match the workbook. Convert to enums later only if you want filtering by them.
- Search uses `ilike`. That is fine for thousands of rows. If search becomes slow, add a trigram index in a new migration.
