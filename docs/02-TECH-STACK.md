# 02 — Tech stack (fixed)

Use ONLY what is listed. Adding anything else requires the project owner's approval and an update to this file.
Install the latest stable version at setup time (do not hard-code versions from memory). If the installed Next.js is 16 or newer, the session-refresh file is `src/proxy.ts`; for 15 or older it is `src/middleware.ts` — follow the installed version's official docs.

## Core
| Purpose | Choice | Notes |
|---|---|---|
| Framework | Next.js (App Router) + React + TypeScript | Frontend and backend in one. No separate server |
| Hosting | Vercel | Region near Supabase (Singapore `sin1`). Hobby is a personal, non-commercial plan: because SIGAP holds work data of an employer's hospital site, confirm with the employer that this use is acceptable and read Vercel's current terms (docs/08, docs/11). If in doubt use a paid plan |
| Database/Auth/Storage | Supabase (PostgreSQL, Auth, Storage) | Region Singapore |
| Styling | Tailwind CSS + shadcn/ui + lucide-react | Tokens in `globals.css` |
| Theme | next-themes | light / dark / system |
| Fonts | `next/font/google`: IBM Plex Sans + IBM Plex Mono | see docs/09 |
| Toast | sonner | via shadcn |

## Libraries
| Purpose | Package | Used in |
|---|---|---|
| Supabase | `@supabase/supabase-js`, `@supabase/ssr` | `lib/supabase/*` |
| Validation | `zod` | `features/*/schemas.ts`, `lib/env.ts`. Read the installed major version (3 or 4) before writing schemas: APIs such as `z.uuid()` and `z.flattenError()` differ (docs/05) |
| Forms | `react-hook-form`, `@hookform/resolvers` | feature components |
| Tables | `@tanstack/react-table` | `components/shared/data-table.tsx` |
| Charts | `recharts` (via shadcn `chart`) | dashboard |
| Calendar | `@fullcalendar/react`, `@fullcalendar/daygrid`, `@fullcalendar/timegrid`, `@fullcalendar/interaction` | calendar |
| Excel | `exceljs` | `lib/excel/*` (write) and `features/import` (read, F22) |
| Image resize (server) | `sharp` | export route |
| Image compress (browser) | `browser-image-compression` | `lib/image/compress.ts` |
| Dates | `date-fns` (+ `date-fns-tz` only if needed) | `lib/dates.ts` |
| Server-only guard | `server-only` | top of every `queries.ts` |
| Tests | `vitest` | `lib/**`, `schemas.ts`, excel builders, import mapping |
| Lint naming rules | `@typescript-eslint/naming-convention` (already installed with Next.js ESLint config) | `eslint.config.mjs`, docs/05 section 3 |
| Supabase CLI | `supabase` (dev dependency) | `npm run db:types` |

shadcn components to add: button input textarea label select command popover dialog alert-dialog sheet table badge card tabs sonner dropdown-menu checkbox skeleton separator tooltip chart calendar. For forms use `react-hook-form` with the shadcn form primitives available in the installed version.

## Forbidden
Prisma, Drizzle or any ORM; Redux, Zustand, Jotai, React Query/SWR (Server Components + Server Actions are enough); axios; moment, dayjs; styled-components, MUI, Ant Design, Chakra; NextAuth/Auth.js (Supabase Auth only); Express or any extra backend; localStorage/sessionStorage for app data; TipTap/rich-text editors; drag-and-drop libraries; any analytics/tracking.

## package.json scripts (create exactly these)
```json
{
  "dev": "next dev",
  "build": "next build",
  "start": "next start",
  "lint": "next lint",
  "typecheck": "tsc --noEmit",
  "test": "vitest run",
  "db:types": "supabase gen types typescript --project-id $SUPABASE_PROJECT_ID --schema public > src/types/database.ts"
}
```
If the installed Next.js has no `next lint` (removed in newer versions), use `eslint .` instead and keep the script name `lint`.
`SUPABASE_PROJECT_ID` is set in the shell only, never committed. The CLI needs `npx supabase login` once.

## Free-tier facts to design around
- Supabase Free: 500 MB database, 1 GB file storage, project pauses after about 1 week of inactivity. Mitigation: daily use, plus a keep-alive job hitting `/api/health` (docs/11).
- Photos are compressed in the browser to about 300 KB so 1 GB lasts years.
- Vercel Hobby: non-commercial use and function time limits that change over time. Check the current limit in Vercel's docs at setup and set `maxDuration` at or below it; if the limit is under 60 s, lower the photo cap in docs/07 accordingly.
- Request bodies through Vercel functions are size-limited (about 4.5 MB): photos go browser -> Supabase Storage directly; the Excel import (F22) is capped at 5 MB, so check the current limit and lower the cap if needed.
- Supabase returns at most 1000 rows per request: full-range reads must page (docs/04).
