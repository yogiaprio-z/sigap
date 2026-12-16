---
description: Self-review the current changes against the rules
---
# /review-diff

Check the current git diff only. For each item answer PASS or FAIL with file and line:
1. Everything in the diff is required by the task. List anything extra.
2. No `any`, `@ts-ignore`, `eslint-disable`, `console.log`, TODO, placeholder or fake data.
3. Page files are thin; no Supabase calls in `page.tsx` or components; actions validate with the shared Zod schema and return `ActionResult`.
4. Dates use `lib/dates.ts`; no `new Date('YYYY-MM-DD')`; "today" uses `todayWib()`.
5. Loading, empty, error and pending states exist. Labels and error text are Indonesian.
6. No duplicate of an existing component or helper. No new dependency.
7. No patient identity anywhere.
8. Names and casing follow `docs/05` section 2 (acronyms as words, `UPPER_SNAKE_CASE` constants, `xSchema`/`XInput`, `list*`/`get*`); the naming lint passes without disables.
9. UI text uses "Kendala" and "Ekspor", sentence case; no "Issue"/"Export" in strings.
10. Every mutating action starts with `requireRole`/`requireUser`; `actions.ts` exports only Server Actions; no `created_by`, `resolved_date`, `completed_at` sent from code.
11. Queries that need all rows page past 1000; business dates use `todayWib()`.
Fix every FAIL, rerun `npm run typecheck && npm run lint && npm test`, then report.
