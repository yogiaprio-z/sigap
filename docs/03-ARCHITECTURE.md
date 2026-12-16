# 03 — Architecture, folders, file responsibilities

## Principles
1. Server Components read, Server Actions write. Route Handlers only for Excel export, backup export, calendar range, search, health.
2. Feature folders own their domain. Shared UI is domain-free.
3. One Zod schema per form, shared by client and server.
4. The database enforces security (RLS). The UI hides what a role cannot do, but never relies on that.

## Folder tree
```
src/
├─ app/
│  ├─ layout.tsx                 root layout, fonts, ThemeProvider, Toaster
│  ├─ globals.css                design tokens (CSS variables), Tailwind
│  ├─ manifest.ts                PWA manifest
│  ├─ not-found.tsx, error.tsx
│  ├─ (auth)/login/page.tsx      login form page
│  ├─ (app)/
│  │  ├─ layout.tsx              auth guard + AppShell (sidebar, header)
│  │  ├─ loading.tsx
│  │  ├─ dashboard/page.tsx
│  │  ├─ work-logs/{page.tsx, new/page.tsx, [id]/page.tsx, [id]/edit/page.tsx}
│  │  ├─ issues/{page.tsx, new/page.tsx, [id]/page.tsx, [id]/edit/page.tsx}
│  │  ├─ coordinations/{page.tsx, new/page.tsx, [id]/edit/page.tsx}
│  │  ├─ module-analyses/{page.tsx, new/page.tsx, [id]/edit/page.tsx}
│  │  ├─ calendar/page.tsx
│  │  ├─ tasks/page.tsx
│  │  ├─ notes/{page.tsx, [id]/page.tsx}
│  │  └─ settings/{page.tsx, import/page.tsx}
│  └─ api/
│     ├─ export/excel/route.ts   GET -> .xlsx download
│     ├─ export/backup/route.ts  GET -> .json backup (F20)
│     ├─ calendar/route.ts       GET ?start&end -> events JSON
│     ├─ search/route.ts         GET ?q -> grouped results (F21)
│     └─ health/route.ts         GET -> calls rpc health_ping
├─ features/
│  ├─ auth/            actions.ts (login, loginAsDemo, logout, changePassword, updateProfile), guards.ts (requireUser, requireRole; server-only, NOT 'use server'), demo.ts, queries.ts, schemas.ts, types.ts, components/{login-form,password-form,profile-form}.tsx
│  ├─ reference/       queries.ts (units, categories, menu refs), actions.ts (create/update unit, category), components/{unit-combobox,menu-ref-combobox}.tsx
│  ├─ work-logs/       schemas.ts, types.ts, queries.ts, actions.ts, components/{work-log-form,work-log-table,work-log-filters,work-log-detail}.tsx (the same form serves duplicate via ?from=)
│  ├─ attachments/     schemas.ts, types.ts, queries.ts, actions.ts (createAttachment, replaceAttachmentFile, deleteAttachment, copyAttachments), components/{photo-uploader,photo-gallery,redact-dialog}.tsx
│  ├─ issues/          schemas.ts, types.ts, queries.ts, actions.ts (incl. createIssueFromWorkLog, markIssueRead), report-text.ts, components/{issue-form,issue-table,issue-timeline,issue-status-select,copy-report-button,mark-read}.tsx
│  ├─ coordinations/   schemas.ts, types.ts, queries.ts, actions.ts, components/*
│  ├─ module-analyses/ schemas.ts, types.ts, queries.ts, actions.ts, components/*
│  ├─ tasks/           schemas.ts, types.ts, queries.ts, actions.ts, components/{task-board,task-form}.tsx
│  ├─ notes/           schemas.ts, types.ts, queries.ts, actions.ts, components/*
│  ├─ calendar/        queries.ts, components/{calendar-view,day-panel}.tsx
│  ├─ dashboard/       queries.ts, components/{stat-cards,activity-chart,unit-chart,category-chart,area-chart,issue-status-chart,aging-table,period-picker}.tsx
│  ├─ export/          schemas.ts (export params), queries.ts (data for workbook and backup), components/export-dialog.tsx
│  ├─ search/          queries.ts, components/command-search.tsx
│  └─ import/          schemas.ts, parse.ts (pure, tested), actions.ts, components/import-wizard.tsx
├─ components/
│  ├─ ui/              shadcn output
│  ├─ layout/          app-shell.tsx, sidebar.tsx, mobile-nav.tsx, theme-toggle.tsx, user-menu.tsx, demo-banner.tsx
│  └─ shared/          page-header.tsx, empty-state.tsx, confirm-dialog.tsx, data-table.tsx, status-badge.tsx, pagination.tsx, filter-bar.tsx, submit-button.tsx
├─ lib/
│  ├─ supabase/        client.ts, server.ts, session.ts (refresh logic used by proxy/middleware)
│  ├─ excel/           workbook.ts, sheets/{work-logs,issues,coordinations,analyses,summary,photos}.ts, styles.ts
│  ├─ image/           compress.ts, redact.ts (canvas helpers)
│  ├─ env.ts           Zod-validated env
│  ├─ dates.ts         todayWib, formatDate, formatDayName, formatTime, formatDateTime, monthRange, addDays, parseIsoDate, isBeforeToday
│  ├─ action-result.ts ActionResult<T> type + ok()/fail()/fieldErrorsOf() helpers
│  ├─ labels.ts        Indonesian labels for enums (status, priority) and badge variants
│  └─ utils.ts         cn(), escapeLike(), emptyToNull()
├─ types/database.ts   generated
└─ proxy.ts | middleware.ts   session refresh + redirect unauthenticated users to /login
```
Tests live next to the file: `dates.test.ts`, `schemas.test.ts`, `workbook.test.ts`.

## File responsibilities (contract)
| File | Responsibility | Must NOT |
|---|---|---|
| `page.tsx` | Parse params/searchParams (Zod), call queries, render | Contain logic, call Supabase |
| `schemas.ts` | Zod schemas + inferred input types, search-param schemas | Import server-only code |
| `types.ts` | Row/view types for the feature (derived from `Database`) | Contain runtime code |
| `queries.ts` | Server-only reads (`import 'server-only'`), return typed data or throw a typed error | Mutate data, use `'use client'` |
| `actions.ts` | `'use server'`; guard (`requireRole`/`requireUser`), validate, mutate, revalidate, return `ActionResult` | Export non-async values or helpers (every export becomes a callable endpoint) |
| `guards.ts` | server-only `requireUser`, `requireRole`; refuse missing session, wrong role, demo account | Be marked `'use server'` |
| `components/*` | UI. Client only where needed | Fetch data, call Supabase (except `photo-uploader` Storage upload) |
| `lib/*` | Pure helpers/clients | Import from `features/` or `app/` |

## Data flows
**Read:** `page.tsx` -> `features/x/queries.ts` -> `lib/supabase/server.ts` -> Postgres (RLS) -> typed rows -> components.

**Write:** client form (RHF + zodResolver) -> Server Action -> auth+role -> `schema.safeParse` -> insert/update -> `revalidatePath` -> `ActionResult` -> toast + `router.push`.

**Photo upload:** `photo-uploader` compresses (max 1600px, <= 300 KB target) -> `storage.upload('<uid>/<yyyy>/<mm>/<uuid>.jpg')` from the browser -> Server Action `createAttachment` inserts the `attachments` row (verifies parent ownership) -> if DB insert fails, delete the object.

**Redact of a saved photo:** upload new object -> `replaceAttachmentFile` updates the row -> delete old object (never overwrite).

**Photo view:** queries return `storage_path`; the server creates signed URLs (60-300 s) with `createSignedUrls`; components render them.

**Export:** UI fetches `/api/export/excel?from&to&sheets&photos` -> route validates params -> `features/export/queries.ts` loads rows -> `lib/excel/workbook.ts` builds -> binary response with `Content-Disposition`.

**Backup / search:** `/api/export/backup` and `/api/search` follow the same pattern as the other route handlers: validate, check the session and role, query with the user's session, respond.

**Demo:** a profile with `is_demo = true` is read-only. The database refuses its writes (RLS, migration 0005); `requireRole` refuses them earlier with a friendly message. Details in `docs/12-DEMO-MODE.md`.

**Cross-feature rule:** a feature never imports another feature's code, except `features/reference` and `features/attachments`. When a feature needs another feature's table (dashboard, calendar, export, search, backup, `createIssueFromWorkLog`), it reads that table with its own query.

**Auth:** `proxy/middleware` refreshes the session cookie and redirects anonymous users to `/login`, except for `/login`, `/api/health`, `/manifest.webmanifest`, the icon files and static assets. `(app)/layout.tsx` also verifies the user server-side and loads the profile (role). Programmer role is redirected away from every route except `/issues/**` and `/settings`.

## Standard types
```ts
// lib/action-result.ts
export type ActionResult<T = void> =
  | { ok: true; data: T }
  | { ok: false; error: string; fieldErrors?: Record<string, string[]> };
```

## Environment
`lib/env.ts` parses `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY`, `NEXT_PUBLIC_SITE_URL` with Zod and throws a clear message when missing. The only other allowed variables are the four optional, server-only `DEMO_*` variables of `docs/12-DEMO-MODE.md`. No other env var is allowed.
