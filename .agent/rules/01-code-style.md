# Rule 01 — Code style (TypeScript / React / Next.js)
Activation: Glob `**/*.ts,**/*.tsx`

Full table and examples: `docs/05-CODING-STANDARDS.md`. This is the enforceable summary.

## TypeScript
- `strict` is on, plus `noUncheckedIndexedAccess`. No `any`. Use `unknown` and narrow/parse with Zod at boundaries (form input, route params, search params, API responses).
- `import type { X }` for type-only imports. Use the `@/` alias for everything under `src/`. No `../../..` chains.
- Named exports only. Default export is allowed only for Next.js special files: `page`, `layout`, `loading`, `error`, `not-found`, `route` (named HTTP handlers), `manifest`.
- Prefer `type` over `interface`. No enums — use string unions or `as const` objects. No classes unless required by a library.
- Calendar dates are strings, never `Date` (see Dates).

## Naming and casing
- Files and folders in `src/`: `kebab-case`. Components and types: `PascalCase`. Functions, variables, parameters: `camelCase`. Module-level constants (including `as const` objects, header lists, label maps): `UPPER_SNAKE_CASE`.
- Props type `XProps`; Zod schema `xSchema`; inferred types `XInput` (z.input) / `XData` (z.output); handlers `handleX`; handler props `onX`; hooks `useX`; booleans `isX`/`hasX`/`canX`/`shouldX`.
- Acronyms are words: `todayWib`, `parseIsoDate`, `userId`, `siteUrl`. Never `parseISODate`, `userID`.
- DB-shaped objects (rows, payloads, RPC params) keep `snake_case` keys. Do NOT write a mapper to camelCase. Enum values are English DB values.
- Query functions `list*`, `get*`, `count*`, `parse*Filters`. Server Actions are verb + noun: `createWorkLog`, `updateIssueStatus`.
- Fixed uppercase stays: `ISS-YYYY-NNNN`, area names as stored, Excel headers (constants), env vars.
- The ESLint `naming-convention` rule in `eslint.config.mjs` enforces this. Never disable it.

## Size and structure
- File max ~200 lines. Function max ~40 lines. Component max ~150 lines. If larger, split by responsibility (see docs/03).
- One exported component per file. Small private helpers in the same file are fine.
- Early returns instead of deep nesting (max 3 levels).
- No dead code, no commented-out code, no unused exports, no unused parameters.

## Comments
- Only explain WHY, never WHAT. No section banners, no "// Added", no emojis, no TODO.
- Exported functions in `lib/` get a one-line JSDoc only when behavior is non-obvious.

## React / Next.js
- Server Components by default. Add `'use client'` only for state, effects, event handlers, or browser APIs, and push it to the smallest leaf component.
- Data reads happen in Server Components via `features/*/queries.ts`. Mutations happen via Server Actions in `features/*/actions.ts`. Do not call Supabase directly from `page.tsx` or components (the one exception is the browser Storage upload in `photo-uploader`).
- A file with `'use server'` may export only async Server Actions. Guards (`requireRole`, `requireUser`), Zod schemas, types, constants and helpers live in other files (`guards.ts`, `schemas.ts`, `types.ts`).
- Forms: `react-hook-form` + `zodResolver` using the SAME schema as the server action. The server action must re-validate with that schema.
- Every server action: (1) `requireRole`/`requireUser`, reject if not ok, (2) `schema.safeParse`, (3) DB call, (4) `revalidatePath`, (5) return `ActionResult<T>` — never throw to the client for expected errors. Do not send `created_by`, `resolved_date`, `completed_at`.
- `useEffect` is a last resort. Never fetch data in `useEffect` when a Server Component can do it. Allowed: debounced search input (F21) and the one-time `markIssueRead` call (F19).
- Keys in lists: stable ids, never array index for dynamic lists.

## Dates (important)
- Calendar dates are strings `YYYY-MM-DD`; times `HH:mm`. Never do `new Date('2026-11-16')` (timezone shift).
- Timezone is `Asia/Jakarta` (WIB). Vercel runs in UTC, so "today" must come from `todayWib()` in `src/lib/dates.ts`, never `new Date()` directly. Timestamps are shown with `formatDateTime`/`formatTime` (WIB).
- Display with `date-fns` + `id` locale via helpers in `src/lib/dates.ts`.

## Errors and logging
- Check `error` from every Supabase call. Map to a friendly Indonesian message in the action; log technical detail with `console.error` on the server only.
- No `console.log` anywhere. No `alert()`.
