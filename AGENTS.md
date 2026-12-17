# AGENTS.md — SIGAP

SIGAP ("sigap" is the Indonesian word for alert/prepared; it is not an acronym) is a web app for one IT site operator at a hospital to record daily SIMRS support work, track issues ("kendala") handed to programmers, attach photos, keep notes/to-dos, and export reports to Excel. Right now only the owner uses it, as the operator. The programmer role is built and must work even though no programmer account exists yet. Read-only demo accounts are optional (`docs/12-DEMO-MODE.md`).

## You must follow, in this order of authority
1. `supabase/migrations/*.sql` — for database detail only (columns, enums, constraints, functions).
2. `docs/*.md` — the specification. It wins over everything else, including your own knowledge or habits.
3. `.agent/rules/*.md` — working rules.
4. Official docs of the installed library versions (read `node_modules/<pkg>` types when unsure).

If docs and a request conflict, or a detail is missing: **stop and ask**. Offer 2 options with a recommendation. Never invent business rules, table columns, or abbreviations (for example the meaning of "MP" is not defined — treat "Ref. MP" as an opaque text field).

## Work protocol (every task)
1. Open `docs/10-TASKS.md`, find the task ID given by the user. Do only that task.
2. Read only the docs listed in that task, plus `AGENTS.md` and `.agent/rules/04-anti-slop.md`. Always follow `docs/05-CODING-STANDARDS.md` naming (section 2) when you write code.
3. Write a short plan: files to create/edit (max ~6 files). Then implement without waiting for confirmation, unless a rule tells you to ask.
4. After implementing, run: `npm run typecheck && npm run lint && npm test && npm run build` (skip `test` if the task has no tests; skip `build` if the task says so). Lewati npm run build selama src/app belum ada (entry point pertama dibuat di T03).
5. Fix every error you caused. Do not silence errors with `any`, `@ts-ignore`, or eslint-disable.
6. Final report (max 12 lines): files changed, commands run with real result, deviations from spec, what the next task needs.

## Hard rules (summary — details in `.agent/rules/`)
- Stack is fixed in `docs/02-TECH-STACK.md`. No new dependency without asking.
- Folder layout and file responsibilities are fixed in `docs/03-ARCHITECTURE.md`.
- Database changes only through a new file in `supabase/migrations/` (style and privileges: `docs/05` section 4, `rules/03`). Never edit a migration the owner has applied. Never use the service role key.
- UI text is Indonesian and uses the glossary in `docs/01` ("Kendala", never "Issue"; "Ekspor", never "Export"). Visual design follows `docs/09-DESIGN-SYSTEM.md` exactly; `design/reference.html` is a visual reference only, never copied into `src/`. Code identifiers, comments, commits are English. DB columns and enum values are `snake_case` English and are used as-is in TypeScript (no camelCase mapping layer).
- Every mutating Server Action starts with `requireRole(...)` or `requireUser()` from `features/auth/guards.ts`. Nothing except actions is exported from an `actions.ts` file.
- Business dates come from `todayWib()` (TypeScript) or `public.today_wib()` (SQL), never `new Date()` / `current_date`.
- No TODO/placeholder/fake data in `src/`. No patient identity anywhere (code, tests, fixtures, logs, screenshots).
- Do not touch files outside the task. Do not refactor, rename, or reformat unrelated code.

## Automation
`/start` (once: read everything, report understanding) and `/next` (pick the first unchecked task in `PROGRESS.md`, show a plan, wait for the owner's confirmation, implement, verify, update `PROGRESS.md`, stop). Workflows are in `.agent/workflows/`. Codex users paste the prompt in `MASTER_PROMPT.md` section E.

## Commands
`npm run dev` · `npm run typecheck` · `npm run lint` · `npm test` · `npm run build` · `npm run db:types`

<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

<!-- BEGIN:nextjs-agent-upgrade -->

## Next.js upgrade reminders

Upgrade reminders emitted by this project's installed Next.js CLI during `next dev` or `next build` are part of the `experimental.agentUpgrade` workflow. Follow these reminders' instructions while respecting user instructions declining upgrades.

<!-- END:nextjs-agent-upgrade -->
