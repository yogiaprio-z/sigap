# 01 — Product

## Purpose
SIGAP is a web app ("sigap" is the Indonesian word for alert/prepared; not an acronym, do not invent an expansion) for one IT site operator (employee of PT Transindo Data Perkasa, placed at a hospital) to:
1. record daily SIMRS support activities with photo evidence,
2. track issues that must be handed to programmers and follow them until resolved,
3. see a calendar of what was done each day,
4. keep notes and a to-do list,
5. export reports to Excel (with photos) in the same format as the operator's current workbook,
6. optionally serve as a portfolio project (demo accounts, docs/12).

The scope is SIMRS / hospital website support only. It is not a general productivity app.

## Current stage of use
Right now SIGAP is used by its owner alone, as the `operator`. The `programmer` role is fully built and must keep working, but no programmer account exists until the owner decides to invite one (docs/11 describes how). Demo accounts are optional and only exist if the owner creates a separate demo project. Nothing in the app may assume a programmer or demo account exists: with only an operator the app must work completely.

## Users and roles
| Role | Who | Can do |
|---|---|---|
| `operator` | The site operator (owner of all data). The first account | Everything on their own data |
| `programmer` | Developer receiving escalated issues (added later) | Read issues (+ their photos), add replies on issues, mark issues as read, edit own profile and password. Nothing else |
| demo (flag `is_demo`) | Visitor of a public demo project (optional) | Read what the role can read. Every write is refused (docs/12) |

There is no public sign-up. Accounts are created manually in the Supabase dashboard.

## Source workbook (reference for field names)
`Log_Operator_Site_SIMRS_*.xlsx` has sheets: Log Harian, Issue Tracker, Koordinasi, Analisis Modul, Dokumentasi MP, Rekap Bulanan, Dashboard, Referensi Menu, Alur Registrasi. The app replaces these:
| Sheet | In the app |
|---|---|
| Log Harian | Work Logs ("Aktivitas") |
| Issue Tracker | Issues ("Kendala", with timeline) |
| Koordinasi | Coordinations |
| Analisis Modul | Module Analyses |
| Rekap Bulanan + Dashboard | Dashboard + "Rekap" sheet in Excel export |
| Referensi Menu | Table `menu_refs` (seeded, searchable dropdown) |
| Dokumentasi MP | Not a separate module. Field `mp_reference` on logs, issues, coordinations, analyses |
| Alur Registrasi | Not a separate module. Use Notes with tag `alur-registrasi` |

## Glossary (one term per concept; the agent must not mix them)
| Concept | UI text (Indonesian) | Code, DB, URL | Notes |
|---|---|---|---|
| Daily activity | Aktivitas | `work_log`, `/work-logs` | Excel sheet "Log Harian" |
| Problem / request to track | Kendala | `issue`, `/issues` | Never write "Issue" in UI text. Excel sheet keeps its old name "Issue Tracker" and header "Ringkasan Kendala" |
| Create issue from an activity | Jadikan kendala | `createIssueFromWorkLog` | |
| Export | Ekspor ("Ekspor Excel") | `export` | File name `Log_Operator_Site_SIMRS_<from>_<to>.xlsx` unchanged |
| Hospital unit | Unit / Instalasi | `unit` | |
| SIMRS menu | Modul / Menu SIMRS | `menu_ref` | label format `AREA | menu` |
| Programmer | programmer | `programmer` | lowercase inside sentences |
| Ref. MP | Ref. MP | `mp_reference` | Meaning NOT defined. Opaque free text. Never interpret or expand it |
| WIB | WIB | `Asia/Jakarta` | the only time zone |

## Features
MVP = must ship. "Phase 7" features come after the MVP tasks (docs/10).
| # | Feature | Stage |
|---|---|---|
| F1 | Login/logout, role-based access | MVP |
| F2 | Work Logs CRUD, filters, search, pagination | MVP |
| F3 | Photo attachments (compress, upload, gallery, redact with black boxes) | MVP |
| F4 | Excel export with photos | MVP |
| F5 | Issues CRUD, status timeline, "copy report for programmer", create issue from a log | MVP |
| F6 | Programmer view (read issues, reply) | MVP |
| F7 | Calendar (month/week/day) | MVP |
| F8 | To-do (3-column board without drag and drop) | MVP |
| F9 | Notes (title, text, tags, pin, search) | MVP |
| F10 | Dashboard (cards + charts + aging list) | MVP |
| F11 | Coordinations CRUD | MVP |
| F12 | Module Analyses CRUD (with photos) | MVP |
| F13 | Settings: profile, units, categories | MVP |
| F14 | PWA manifest (installable) | MVP |
| F15 | Demo data (SQL seed) | Optional |
| F16 | Read-only demo accounts (one-click from login) | Optional, docs/12 |
| F17 | Change password, duplicate an activity | Phase 7 |
| F18 | Dashboard "Perlu perhatian" panel, issue follow-up date | Phase 7 |
| F19 | New-reply / unanswered markers on issues | Phase 7 |
| F20 | Full data backup (JSON) | Phase 7 |
| F21 | Global search (Ctrl+K) | Phase 7 |
| F22 | Import activities from the old Excel workbook | Phase 7 |

## Out of scope (do not build)
Offline mode, push/email notifications, rich-text editor, drag-and-drop kanban, multi-tenant/organizations, public sign-up, comments on logs, real-time sync, AI features, PDF export, importing sheets other than "Log Harian" (F22 covers only that), any storage of patient data.

## Success criteria
- Operator can log an activity with 3 photos from a phone in under 90 seconds.
- Monthly Excel export opens correctly in Excel and matches the workbook's column headers (docs/07).
- Programmer account sees only issues, never logs/notes/tasks.
- Lighthouse accessibility >= 90 on dashboard and work log form.
