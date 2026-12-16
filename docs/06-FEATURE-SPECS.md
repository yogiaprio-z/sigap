# 06 — Feature specifications

Conventions: "req" = required. Text caps: short 200, long 5000. All labels Indonesian, using the glossary in docs/01 (always "Kendala", "Ekspor"). Every list has loading (skeleton), empty (EmptyState with CTA) and error (`error.tsx` or inline alert) states. Dates `YYYY-MM-DD`. "Today" = `todayWib()`.

## F1 Auth
- Route `/login`: email + password, button "Masuk". Wrong credentials -> "Email atau kata sandi salah." No sign-up link, no forgot-password (the owner resets in Supabase; changing the password while signed in is F17).
- Below the form, section "Coba tanpa akun" with buttons "Demo sebagai operator" and "Demo sebagai programmer" (only roles whose `DEMO_*` env pair is complete; with no env the section does not render). Each runs `loginAsDemo` (docs/12). Layout in docs/09 section 7.1.
- `logout` action in user menu. After login redirect to `/dashboard` (operator) or `/issues` (programmer).
- Unauthenticated access to any `(app)` route -> `/login`.
- Programmer can open only `/issues/**` and `/settings`. Anything else -> redirect `/issues`.
- Acceptance: operator/programmer redirects verified; session persists on refresh; direct URL to `/work-logs` as programmer redirects.

## F2 Work Logs (`/work-logs`)
**Fields (form `/work-logs/new`, `/work-logs/[id]/edit`)**
| Field | Label | Rule |
|---|---|---|
| `log_date` | Tanggal | req, default `todayWib()`, query `?date=` prefill |
| `start_time`, `end_time` | Jam mulai, Jam selesai | optional `HH:mm`; end >= start |
| `unit_id` | Unit / Instalasi | req, `UnitCombobox`, can create new unit inline |
| `menu_ref_id` | Modul / Menu SIMRS | req, `MenuRefCombobox`: search by label, grouped by `area` |
| `category_id` | Kategori aktivitas | req, select |
| `description` | Uraian aktivitas / langkah | req, 10-5000 |
| `result` | Hasil / output | optional |
| `obstacle` | Kendala / temuan | optional |
| `follow_up` | Tindak lanjut | optional |
| `coordinated_with` | Koordinasi dengan | optional, 200 |
| `mp_reference` | Ref. MP / tiket | optional, 200 |
| `status` | Status | req, default `done` |
| `notes` | Catatan / pembelajaran | optional |
| photos | Foto bukti | up to 5, see F3 |

Form layout: single column on mobile; two columns for date/time and unit/menu on `md+`. Sticky bottom bar with "Simpan" and "Batal". After save -> `/work-logs/[id]`. If saving fails the form keeps everything the user typed and shows the error (no data loss on a weak connection).

**List**: columns Tanggal, Hari, Unit, Modul/Menu, Kategori (colored dot + name), Uraian (2-line clamp), Status badge, Foto (count), actions (lihat, ubah, hapus). Below `md` show cards instead of table.
Filters in URL: `from`, `to`, `unit`, `area`, `category`, `status`, `q` (search in description, obstacle, result), `page`. Default period = current month. Page size 20, newest first. Button "Ekspor Excel" passes current `from`/`to`.
**Detail**: all fields, photo gallery, linked issue (if any), buttons: Ubah, Duplikat (F17), Hapus (ConfirmDialog), "Jadikan kendala" (hidden if already linked).
**Delete**: the Server Action removes the storage objects first, then the row; attachment rows cascade.
**Acceptance**: create/edit/delete works; filters persist in URL; validation errors shown per field; end time before start time rejected; list matches RLS (only own rows).

## F3 Attachments / photos
- Component `PhotoUploader` used in work log, issue, coordination and module analysis forms. Accept `image/jpeg,image/png,image/webp`; on mobile two buttons: "Ambil foto" (camera) and "Pilih dari galeri".
- Before upload: compress (max side 1600 px, target <= 300 KB, output JPEG). Reject if still > 2 MB. The result must carry **no EXIF or GPS metadata** and the orientation must be correct (re-encoding through a canvas does both; do not enable any "preserve EXIF" option).
- Max 5 photos per parent in one save; no hard cap overall beyond storage.
- Each photo: optional caption (150).
- **Privacy gate**: when at least one photo is chosen a required checkbox appears: "Saya memastikan foto tidak memuat identitas pasien (nama, no. RM, tanggal lahir)". Save is blocked until checked.
- **Redact (Samarkan)**: each preview has "Samarkan" opening `RedactDialog`: draw solid black rectangles over areas on a canvas (not blur: blur can be partly reversed), "Terapkan" replaces the image. Pure client-side before upload.
- Upload from browser to Storage path `<uid>/<yyyy>/<mm>/<uuid>.jpg`, then Server Action `createAttachment` stores metadata. Upload and DB insert happen after the parent row is saved; on failure show a retry for that photo only.
- Redacting a photo that is ALREADY saved: upload the new file to a new path, call `replaceAttachmentFile(id, newPath, meta)` (verifies the path prefix is the user's uid, updates `storage_path`, `size_bytes`, `width`, `height`), then delete the old object. If the row update fails, delete the new object and keep the old one. Objects are never overwritten (no UPDATE policy).
- Gallery: thumbnails grid, click opens lightbox with caption, delete button (ConfirmDialog) that removes DB row and storage object.
- Acceptance: 3 photos of 4 MB each become <= 2 MB and upload; a photo from a phone camera has no GPS data after compression (check with any EXIF viewer); privacy checkbox blocks save; deleting a photo removes the object; programmer cannot open photos of work logs.

## F4 Excel export
Spec in `docs/07-EXCEL-EXPORT.md`. UI: dialog "Ekspor Excel" with period (from/to, default current month), checkboxes for sheets, checkbox "Sertakan foto". Button shows pending state; file downloads as `Log_Operator_Site_SIMRS_<from>_<to>.xlsx`.

## F5 Issues = "Kendala" (`/issues`)
**Fields**
| Field | Label | Rule |
|---|---|---|
| `reported_date` | Tanggal dilaporkan | req, default today |
| `unit_id` | Unit / Instalasi | req |
| `menu_ref_id` | Modul / Menu | optional |
| `reporter` | Pelapor / user | optional |
| `summary` | Ringkasan kendala | req, 10-5000 |
| `priority` | Prioritas | req, default medium |
| `impact_note` | Dampak | optional |
| `initial_check` | Pemeriksaan awal | optional |
| `workaround` | Tindakan / solusi sementara | optional |
| `status` | Status | req, default open |
| `escalated_to` | Eskalasi ke | optional, but REQUIRED when status is `escalated` ("Isi tujuan eskalasi.") |
| `pic` | PIC tindak lanjut | optional |
| `next_action_date` | Tindak lanjut berikutnya | optional date (F18) |
| `mp_reference` | Ref. MP | optional |
| `final_note` | Hasil akhir / catatan | optional |
| photos | Foto | as F3 |
`resolved_date` is not a form field and is not sent: the database sets it when status becomes `resolved` and clears it otherwise.

**List**: code, tanggal, unit, ringkasan, prioritas badge, status badge, umur (hari, only if not resolved), PIC, and a marker (F19). Filters: status (multi), priority, unit, `q`, `stale=1` (no activity for 7 days), `followup=overdue`. Default: all not resolved, oldest first. Tab "Selesai" shows resolved.
**Detail** (`/issues/[id]`): header with code + status select; info blocks; photos; **Timeline** (newest last) of `issue_events`; form "Tambah catatan". Changing status writes a `status_change` event automatically ("Status: A -> B", labels from `labels.ts`); setting `escalated_to` for the first time writes an `escalation` event.
**Copy report**: button "Salin laporan untuk programmer" builds text with `report-text.ts` and copies to clipboard:
```
[ISS-2026-0001] <summary>
Dilaporkan : 16/11/2026
Unit       : <unit>
Menu       : <menu label or ->
Pelapor    : <reporter or ->
Prioritas  : <label>
Dampak     : <impact_note or ->
Pemeriksaan awal: <initial_check or ->
Solusi sementara: <workaround or ->
Ref. MP    : <mp_reference or ->
Foto       : <n> lampiran
Detail     : <NEXT_PUBLIC_SITE_URL>/issues/<id>
```
**From a work log**: "Jadikan kendala" runs `createIssueFromWorkLog` (it lives in `features/issues/actions.ts` and reads the work log itself; it imports nothing from `features/work-logs`). It creates an issue prefilled (unit, menu, `summary` = obstacle or description, `reporter` = coordinated_with), sets `work_logs.issue_id`, copies photos via storage copy, redirects to the issue edit page.
**Programmer view**: same list/detail read-only plus form "Balas" that inserts `programmer_reply`. No edit/delete buttons. A programmer sees every issue in the project, so the operator must keep patient identity and credentials out of issues (docs/08).
**Acceptance**: code auto-generated; resolve sets date; escalated without target rejected with a field error; timeline events created; copy text exactly as above; programmer cannot edit (verify also by RLS).

## F7 Calendar (`/calendar`)
- FullCalendar with views month (default), week, day. Locale `id`, week starts Monday.
- Data from `GET /api/calendar?start=YYYY-MM-DD&end=YYYY-MM-DD` (validated, operator only). Events: work logs (title `<unit> — <menu area>`, background = category color, white text), issues reported that day (outlined, `--status-problem-fg`), issue follow-up dates `next_action_date` (outlined, `--status-wait-fg`, title "Tindak lanjut <code>"), tasks with due date (outlined, gray). If a log has `start_time` it is timed, else all-day.
- Click a date -> side panel (Sheet) listing that day's logs with photo count, button "Tambah aktivitas" -> `/work-logs/new?date=YYYY-MM-DD`. Click a log event -> `/work-logs/[id]`.
- Legend with category colors (dot + text). Mobile: default to a list/day-friendly view with a compact toolbar.
- Acceptance: logs appear on the right day in WIB; colors match categories; navigating months refetches only the visible range.

## F8 Tasks (`/tasks`)
Fields: `title` req (1-200), `description`, `priority`, `due_date`, `status`, optional link to an issue (select of open issues). Board with 3 columns (todo, in_progress, done); each card has a status menu to move it (no drag and drop), edit, delete. Overdue (`isBeforeToday(due_date)` and not done) shows a red "Terlambat" badge. `completed_at` is set and cleared by the database; the app never sends it. Filter by priority and "terlambat" (`?overdue=1`).

## F9 Notes (`/notes`)
Grid/list of notes; pinned first. Fields: title (req), content (plain text, shown with `whitespace-pre-wrap`), tags (comma separated, lowercase, max 10, each <= 30). Search `q` over title/content, filter by tag. Pin/unpin toggle. No rich text.

## F10 Dashboard (`/dashboard`, operator only)
Period selector (URL `from`/`to`; presets: Bulan ini (default), Bulan lalu, 7 hari, Custom). Content:
0. "Perlu perhatian" (F18), above the strip.
1. Four stat cells from `dashboard_summary`: Aktivitas tercatat, Kendala terbuka, Kendala selesai (periode), Koordinasi tercatat.
2. Bar chart: aktivitas per hari (`activities_per_day`, zeros included).
3. Horizontal bar: aktivitas per unit.
4. Donut: aktivitas per kategori (use category colors).
5. Bar: aktivitas per modul/area (top 8 + "Lainnya").
6. Kendala per status (`issues_by_status`).
7. Table "Kendala terbuka terlama" (`open_issues_aging`, 10 rows) with age in days; rows link to the issue.
8. "Aktivitas terbaru" (5 rows).
Every chart has an accessible text summary (`aria-label`) and an empty state "Belum ada data pada periode ini."

## F11 Coordinations / F12 Module Analyses
CRUD with list + form using the fields in docs/04 column mapping. Required: coordinations `coord_date`, `with_whom`, `topic`; analyses `analysis_date`, `module_area`. Date-range filter and `q` search. Coordinations and analyses support photos (F3); coordinations also an optional issue link.

## F13 Settings (`/settings`)
- Profile (any role): edit `full_name`, `job_title` (uses `requireUser`).
- Change password (F17), any role.
- Units (operator): list, add, rename, delete (delete blocked with a message if the unit is used).
- Categories (operator): list, add, rename, color picker (hex; the form warns when the color has less than 4.5:1 contrast with white, because calendar events put white text on it), reorder via `sort_order` number input, delete blocked if used.
- Data (operator): link "Unduh cadangan data" (F20), link "Impor dari Excel" (F22).
- Programmer sees profile and password only.

## F14 PWA
`app/manifest.ts`: name "SIGAP", short_name "SIGAP", description "Catatan kerja operator SIMRS", `display: standalone`, `theme_color` = light `--primary`, `background_color` = light `--background`, icons 192 and 512 (letter "S" in IBM Plex Sans 600, white on `#0F766E`, flat, no gradients). The manifest and icons must be reachable without a session (docs/03 proxy rules). No service worker, no offline.

## F16 Demo accounts (optional)
Spec in `docs/12-DEMO-MODE.md`. Acceptance: the checklist in docs/12 section 5 passes. Not needed while the app is used only by its owner.

---
## Phase 7 features (after the MVP tasks)

## F17 Change password and duplicate an activity
**Change password** (Settings, any role, refused for demo): fields "Kata sandi saat ini", "Kata sandi baru", "Ulangi kata sandi baru". Rules: new password 12-72 characters, must differ from the current one, both new fields equal. The action verifies the current password with `signInWithPassword`, then `auth.updateUser({ password })`. Errors: wrong current -> "Kata sandi saat ini salah."; success -> toast "Kata sandi diubah." No email is sent, nothing is logged. Acceptance: wrong current password rejected; session still valid after success; demo account refused.
**Duplicate an activity**: button "Duplikat" on the work log detail opens `/work-logs/new?from=<id>`. The form is prefilled from that log (unit, menu, category, description, result, obstacle, follow_up, coordinated_with, mp_reference, notes) with `log_date` = today, status = `done`, no photos, no issue link. Nothing is saved until "Simpan". Invalid or foreign id -> blank form. Acceptance: copy appears prefilled; original untouched.

## F18 "Perlu perhatian" panel and follow-up date
Panel on the dashboard from `attention_summary(7)`, rows shown only when the count is above zero, each a link:
- "N tugas lewat tenggat" -> `/tasks?overdue=1`
- "N kendala melewati tanggal tindak lanjut" -> `/issues?followup=overdue`
- "N kendala tanpa aktivitas lebih dari 7 hari" -> `/issues?stale=1`
- "Belum ada aktivitas tercatat hari ini." (when `logs_today = 0`) with button "Tambah aktivitas".
When nothing applies the panel is not rendered. Stale excludes `monitoring` and `resolved` (docs/04). Issues have the optional field `next_action_date` ("Tindak lanjut berikutnya"); it also appears in the calendar (F7). Acceptance: counts equal the filtered lists; no panel when all zero.

## F19 New-reply and unanswered markers
Uses `issue_reads` and `issue_activity()`. Opening `/issues/[id]` calls `markIssueRead(issueId)` (upsert `last_read_at = now()`; a tiny client component calls it once on mount, which is the one allowed use of an effect for a write). Markers in the issue list: operator sees "Balasan baru" when `last_reply_at > last_read_at` (or reply exists and never read); programmer sees "Baru" when never read and "Belum dibalas" when `reply_count = 0`. Programmer list filter "Belum dibalas". Demo accounts: no write, no marker error. Acceptance: reply by programmer shows the marker for the operator until the issue is opened; opening clears it.

## F20 Full data backup
Settings > Data > "Unduh cadangan data" -> `GET /api/export/backup` (operator only, Node runtime) returns `sigap-backup-<todayWib>.json` with `exported_at` and one array per table: `units`, `activity_categories`, `work_logs`, `issues`, `issue_events`, `coordinations`, `module_analyses`, `tasks`, `notes`, `attachments` (metadata only, photos are not included). Rows are fetched in pages of 1000. Uses the user's session (RLS). Acceptance: file parses as JSON; row counts equal the app's lists; demo accounts may download (read-only) but the data is fictional.

## F21 Global search (Ctrl+K)
Sidebar button "Cari" and shortcut Ctrl/Cmd+K open a command dialog (shadcn `command`). Typing 2+ characters (debounced 250 ms) calls `GET /api/search?q=` (signed-in required). Operator: up to 5 results each from Aktivitas (description), Kendala (code, summary), Catatan (title). Programmer: Kendala only. Choosing a result navigates to its detail page. `ilike` with `escapeLike`. Empty: "Tidak ada hasil." Acceptance: keyboard-only use works; programmer never gets activities or notes.

## F22 Import activities from the old workbook
Settings > Data > "Impor dari Excel" (`/settings/import`, operator only, refused for demo). Only sheet "Log Harian" of the old workbook, `.xlsx` up to 5 MB, up to 1000 rows. Two steps:
1. **Pratinjau**: upload; a Server Action parses with ExcelJS and returns, per row, either a valid mapped row or a rejection reason, plus totals. Nothing is written.
2. **Impor**: the client sends the valid rows back; the server re-parses every row with `workLogImportSchema` (same field caps as `workLogSchema` but `menu_ref_id` nullable and `description` min 1) and inserts in chunks of 100.
Mapping (docs/04 column mapping): unit by name and category by name (case-insensitive, trimmed) must already exist, otherwise the row is rejected with "Unit tidak ditemukan: <name>" (units are never auto-created); menu matched to `menu_refs.label` case-insensitively, unmatched menu -> imported with null menu and listed as a warning; status text -> enum (Selesai->done, Dalam proses->in_progress, Menunggu->waiting, Diteruskan->forwarded, Tidak dilanjutkan->discontinued), unknown text -> row rejected; dates from real Excel dates or `dd/mm/yyyy` text. Duplicate rule: a row whose (`log_date`, `unit_id`, first 80 characters of `description`) already exists is skipped and counted. Result summary: imported, skipped duplicates, rejected (with downloadable list as text on screen). Photos are not imported. Acceptance: a 3-row fictional workbook imports 3 rows; importing it again skips 3; a row with an unknown unit is rejected, others still import.
