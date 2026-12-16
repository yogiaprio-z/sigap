# Rule 04 — Anti-slop (quality gate)
Activation: Always On

Forbidden, always:
1. Placeholder code: `TODO`, `FIXME`, "implement later", empty handlers, `throw new Error('Not implemented')`, lorem ipsum, fake names/data inside `src/`.
2. Invented APIs. If you are not 100% sure a function, prop, option, or SQL function exists in the installed version, open its type definitions or the official docs first. Do not guess (this includes Zod 3 vs 4 differences).
3. Unrequested extras: extra pages, settings, animations, utility layers, wrappers, "future-proof" abstractions, i18n frameworks, state libraries, extra env vars.
4. Duplicate code: second Button, second date formatter, second table. Search first.
5. Silent failure: empty `catch`, ignoring Supabase `error`, optimistic UI without rollback, success toast before the result, `.select()` that silently truncates at 1000 rows where all rows are needed.
6. Missing states: every data view needs loading, empty, and error states; every form needs pending, field error, and failure feedback (and keeps typed values on failure).
7. Weak typing: `any`, `as unknown as`, non-null `!` to dodge checks, `@ts-ignore`, `eslint-disable`.
8. Narrating comments, emojis in code or UI strings, "Here's the updated code" text inside files.
9. Generic "AI look" UI: gradients, glow, glassmorphism, big hero text, centered marketing layouts, emoji as icons, decorative animation. The full banned list is in `docs/09-DESIGN-SYSTEM.md` section 11; also forbidden: invented metrics (percent change, trends) not computed from the database, icons inside colored squares, identical card rows, cards inside cards.
10. Fabricated progress: saying commands passed without running them; saying a feature works without checking each acceptance criterion in the task.
11. Touching unrelated files, mass reformatting, renaming for taste, changing lockfile without a dependency change.
12. Patient identity anywhere (names, medical record numbers, birth dates, photos of screens with them) — in code, seeds, tests, logs, or comments.
13. Wrong terms or casing: "Issue"/"Export" in UI text, `parseISODate`-style acronym casing, camelCase mappers for DB columns, Indonesian enum values, `current_date`/`new Date()` for business dates.
14. Exporting anything other than Server Actions from a `'use server'` file.

Required, always:
- Re-validate on the server whatever the client validated.
- Accessible forms: every input has a visible label; errors are text, not only color.
- Small, reviewable diffs. If the task needs more than ~6 files, split it and say so.
- When unsure about a requirement: ask a single concrete question with options and a recommendation, then wait.
