# PROGRESS — status task SIGAP

Diperbarui oleh agent di akhir setiap task lewat `/next` (hanya berkas ini yang boleh diubah di luar task). Centang `[x]` hanya bila semua butir "Selesai bila" PASS atau sudah ditandai "perlu dicek pemilik". Pemilik boleh mengedit manual.

Format: `- [ ] Txx judul` · setelah selesai: `- [x] Txx judul — YYYY-MM-DD — catatan singkat (mis. cek pemilik: RLS)`

## Fase 0 — Fondasi
- [x] T01 Project config and skeleton — 2026-12-16 — build n/a sampai T03
- [x] T02 Supabase clients, session refresh, types — 2026-12-17 — login nyata perlu dicek pemilik setelah T03
- [x] T03 Auth: login, logout, current user, guards — 2026-12-19 — login nyata perlu dicek pemilik; styling login dirapikan di T04
  - [x] T03a1, T03a2, dan T03b selesai
- [ ] T04 App shell

## Fase 1 — Aktivitas
- [ ] T05 Reference data and comboboxes
- [ ] T06 Shared UI building blocks
- [ ] T07 Work logs: schema, types, queries
- [ ] T08 Work logs: create and edit
- [ ] T09 Work logs: list, filters, delete
- [ ] T10 Work logs: detail

## Fase 2 — Foto
- [ ] T11 Image compression and uploader
- [ ] T12 Attachments: upload, save, gallery
- [ ] T13 Redact editor (black boxes)

## Fase 3 — Ekspor Excel
- [ ] T14 Workbook builders (pure)
- [ ] T15 Export route with photos
- [ ] T16 Export dialog in UI

## Fase 4 — Kendala
- [ ] T17 Issues: schema, queries, CRUD
- [ ] T18 Issue detail and timeline
- [ ] T19 Create issue from work log, copy report
- [ ] T20 Programmer role

## Fase 5 — Modul lain
- [ ] T21 Coordinations CRUD
- [ ] T22 Module analyses CRUD (with photos)
- [ ] T23 Tasks board
- [ ] T24 Notes
- [ ] T25 Calendar
- [ ] T26 Dashboard
- [ ] T27 Settings

## Fase 6 — Penyempurnaan dan rilis
- [ ] T28 Quality pass
- [ ] T29 PWA
- [ ] T30 Demo verification and README (opsional; hanya bila proyek demo dibuat)
- [ ] T31 Deployment checks

## Fase 7 — Peningkatan (setelah T31)
- [ ] T32 Change password
- [ ] T33 Duplicate an activity
- [ ] T34 Follow-up date and "Perlu perhatian" panel
- [ ] T35 New-reply and unanswered markers
- [ ] T36 Backup export
- [ ] T37 Global search
- [ ] T38 Import from the old workbook (T38a, T38b)
