# 05 — Coding standards (with examples)

The short enforceable version is in `.agent/rules/`. This file is the full rule set with patterns to copy. If a rule here and a snippet elsewhere disagree, this file wins.

## 1. Languages
| Thing | Language |
|---|---|
| UI text (labels, buttons, toasts, errors, empty states) | Indonesian, sentence case, no exclamation marks, no emoji (docs/09 section 8) |
| Code: identifiers, comments, commit messages, branch names, SQL | English |
| Docs in `docs/` | English or Indonesian; keep a file in one language. Quoted UI strings are always Indonesian |

## 2. Naming and casing (the complete table)
| Thing | Case | Example |
|---|---|---|
| Folders and files in `src/` | `kebab-case` | `work-log-form.tsx`, `report-text.ts` |
| Next.js special files and route folders | exactly as Next.js defines (lowercase) | `page.tsx`, `not-found.tsx`, `[id]`, `(app)` |
| Docs and root files | `UPPER-KEBAB` or `UPPER_SNAKE` names are allowed here only | `05-CODING-STANDARDS.md`, `AGENTS.md`, `README.md` |
| React components, component files export | `PascalCase` | `WorkLogForm` |
| Props type | `PascalCase` + `Props` | `WorkLogFormProps` |
| Functions, variables, parameters | `camelCase` | `listWorkLogs`, `fromDate` |
| Module-level constants (primitives, `as const` objects/arrays, header lists, label maps) | `UPPER_SNAKE_CASE` | `PAGE_SIZE`, `WORK_LOG_HEADERS`, `ISSUE_STATUS_LABELS` |
| Types and type aliases | `PascalCase` | `ActionResult`, `WorkLogRow` |
| Generic parameters | `T` or `PascalCase` starting with `T` | `T`, `TRow` |
| Zod schemas | `camelCase` + `Schema` | `workLogSchema`, `demoRoleSchema` |
| Types inferred from schemas | `PascalCase` + `Input` (form values, `z.input`) or `Data` (parsed, `z.output`) | `WorkLogInput`, `WorkLogData` |
| Event handlers declared in a component | `handle` + Event | `handleSubmit` |
| Props that receive handlers | `on` + Event | `onSubmit` |
| Hooks | `use` + Name | `useDebouncedValue` |
| Booleans | prefix `is`, `has`, `can`, `should` | `isDemo`, `hasPhotos` |
| Query functions | `list*` (many, paged), `get*` (one), `count*`, `parse*Filters` (search params) | `listWorkLogs`, `getIssue`, `parseWorkLogFilters` |
| Server Actions | verb + noun | `createWorkLog`, `updateIssueStatus`, `markIssueRead` |
| Env vars | `UPPER_SNAKE_CASE`; browser-visible ones start with `NEXT_PUBLIC_` | `NEXT_PUBLIC_SITE_URL` |
| Database-shaped objects in TS (rows, insert payloads, RPC params) | keep the DB `snake_case` keys, no mapper | `log_date`, `unit_id`, `p_from` |
| Test files | same name + `.test.ts` next to the file | `dates.test.ts` |
| Git branches | `<type>/<task-id>-<slug>`, lowercase | `feat/t08-work-log-form` |
| Commit messages | `type(scope): summary`, lowercase type, imperative | `feat(work-logs): add create form` |

**Acronyms are treated as words**: `todayWib`, `parseIsoDate`, `userId`, `siteUrl`, `PwaIcon`, `mpReference` (as a TS variable; the DB column stays `mp_reference`). Never `parseISODate`, `userID`, `siteURL`.
**Constants vs variables**: use `UPPER_SNAKE_CASE` only for values fixed at module level that never change and are not derived per call. A `const` inside a function is `camelCase`.
**No enums.** Use string unions or `as const` objects. The value of an `as const` object entry is the DB value (English), the label lives in `lib/labels.ts`.
**Fixed uppercase in data**: issue codes `ISS-YYYY-NNNN`, area names in `menu_refs` (as stored), HTTP header names, and the Excel headers (exactly as in docs/07) keep their own casing. Keep such strings in constants, never retype them.
**Indonesian UI casing**: capital letter only at the start of a sentence, label or heading, and for proper nouns (Excel, SIMRS, WIB). Examples: "Tambah aktivitas", "Ekspor Excel", "Demo sebagai operator". Role names inside a sentence are lowercase.

## 3. Lint enforcement (no new dependency)
`@typescript-eslint/naming-convention` ships with the typescript-eslint that Next.js already installs. T01 adds this to `eslint.config.mjs`, runs `npm run lint`, and adapts the syntax to the installed ESLint / typescript-eslint version while keeping the intent. This snippet was written without running it:
```js
{
  files: ['src/**/*.{ts,tsx}'],
  ignores: ['src/components/ui/**', 'src/types/database.ts'],
  rules: {
    '@typescript-eslint/naming-convention': [
      'error',
      { selector: 'default', format: ['camelCase'] },
      { selector: 'import', format: ['camelCase', 'PascalCase'] },
      { selector: 'variable', format: ['camelCase', 'UPPER_CASE', 'PascalCase'] },
      { selector: 'function', format: ['camelCase', 'PascalCase'] },
      { selector: 'parameter', format: ['camelCase'], leadingUnderscore: 'allow' },
      { selector: ['objectLiteralProperty', 'typeProperty'], format: ['camelCase', 'snake_case', 'UPPER_CASE'] },
      { selector: ['objectLiteralProperty', 'typeProperty'], modifiers: ['requiresQuotes'], format: null },
      { selector: 'typeLike', format: ['PascalCase'] },
    ],
    'no-console': ['error', { allow: ['error'] }],
    '@typescript-eslint/no-explicit-any': 'error',
    '@typescript-eslint/ban-ts-comment': 'error',
    '@typescript-eslint/no-non-null-assertion': 'error',
  },
}
```
`console.error` is allowed only in server code for technical detail; `console.log` never.

## 4. SQL style (migrations and seeds)
- Keywords lowercase. Always schema-qualify (`public.work_logs`). One statement per line group, 2-space indent.
- Tables: plural `snake_case`. Enum types: singular `snake_case`. Enum values: English `snake_case`.
- Names: index `<table>_<columns>_idx`; sequence `<name>_seq`; check constraint `<table>_<rule>`; policy `<table>_<role>_<action>`; trigger = function name; function arguments prefixed `p_`.
- Every function: `set search_path = ''`, explicit `security invoker` or `security definer`, then `revoke execute ... from public, anon;` and `grant execute ... to authenticated;` (docs/04).
- Every table: primary key, `created_at`, RLS enabled in the same migration, policies for each role, explicit grants, indexes on foreign keys and filter columns, `updated_at` + `set_updated_at` trigger when it has `updated_at`, `created_by uuid not null default auth.uid()` when user-owned.
- Business dates come from `public.today_wib()`, never `current_date`.
- A migration file header states what and why in two lines, nothing else.

## 5. Server Action pattern
`requireRole`/`requireUser` live in `features/auth/guards.ts` (server-only, NOT in a `'use server'` file: every async export of a `'use server'` file is a callable endpoint). They return `{ ok: true, user }` or `{ ok: false, error }`; the guard also refuses demo accounts with `Akun demo hanya dapat melihat data.`
```ts
// src/features/work-logs/actions.ts
'use server';

import { revalidatePath } from 'next/cache';
import { createClient } from '@/lib/supabase/server';
import { fail, ok, type ActionResult } from '@/lib/action-result';
import { requireRole } from '@/features/auth/guards';
import { workLogSchema, type WorkLogInput } from './schemas';

export async function createWorkLog(input: WorkLogInput): Promise<ActionResult<{ id: string }>> {
  const guard = await requireRole('operator');
  if (!guard.ok) return fail(guard.error);

  const parsed = workLogSchema.safeParse(input);
  if (!parsed.success) return fail('Data tidak valid.', fieldErrorsOf(parsed.error));

  const supabase = await createClient();
  const { data, error } = await supabase.from('work_logs').insert(parsed.data).select('id').single();
  if (error) {
    console.error('createWorkLog failed', error.message);
    return fail('Gagal menyimpan aktivitas. Coba lagi.');
  }

  revalidatePath('/work-logs');
  return ok({ id: data.id });
}
```
- `requireRole('operator')` for operator-only actions, `requireRole('programmer')` for `replyToIssue`, `requireUser()` for actions any signed-in role may do (update own profile, change password). Order inside a guard: session, role, demo.
- Only `login`, `loginAsDemo`, `logout` skip the guards. `markIssueRead` calls `getCurrentUser()` and returns `ok` without writing for demo accounts (so opening an issue never shows a demo error).
- `fieldErrorsOf` is the one helper that turns a Zod error into `Record<string, string[]>`. Zod 4: `z.flattenError(error).fieldErrors`; Zod 3: `error.flatten().fieldErrors`. Put it in `lib/action-result.ts` and check the installed Zod major version.
- Do not send `created_by`, `resolved_date` or `completed_at`; the database fills them.

## 6. Schema pattern
```ts
// src/features/work-logs/schemas.ts
import { z } from 'zod';
import { emptyToNull } from '@/lib/utils';

const optionalText = (max: number) =>
  z.string().trim().max(max).transform(emptyToNull).nullable();

export const workLogSchema = z.object({
  log_date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
  unit_id: z.uuid('Pilih unit'),
  menu_ref_id: z.uuid('Pilih modul/menu'),
  category_id: z.uuid('Pilih kategori'),
  description: z.string().trim().min(10, 'Minimal 10 karakter').max(5000),
  result: optionalText(5000),
  // remaining fields per docs/06
});
export type WorkLogInput = z.input<typeof workLogSchema>;
export type WorkLogData = z.output<typeof workLogSchema>;
```
Written for Zod 4 (`z.uuid()`); with Zod 3 use `z.string().uuid('...')`. Read the installed `zod` types before using any API. Use `z.input` for form values and `z.output` for parsed data when a transform exists. Text caps equal the DB check constraints.

## 7. Query pattern
```ts
// src/features/work-logs/queries.ts
import 'server-only';
import { createClient } from '@/lib/supabase/server';

export async function listWorkLogs(filters: WorkLogFilters) {
  const supabase = await createClient();
  let query = supabase
    .from('work_logs')
    .select('id, log_date, status, description, unit:units(name), category:activity_categories(name,color), attachments(count)', { count: 'exact' })
    .order('log_date', { ascending: false })
    .range(filters.from, filters.to);
  if (filters.unitId) query = query.eq('unit_id', filters.unitId);
  const { data, error, count } = await query;
  if (error) throw new Error(`listWorkLogs: ${error.message}`);
  return { rows: data, total: count ?? 0 };
}
```
For "everything in a range" queries (export, backup, import) loop `.range(offset, offset + 999)` until a page has fewer than 1000 rows (docs/04, PostgREST row limit).

## 8. Page pattern (thin)
```tsx
export default async function WorkLogsPage({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  const filters = parseWorkLogFilters(await searchParams);
  const { rows, total } = await listWorkLogs(filters);
  return (
    <>
      <PageHeader title="Aktivitas" action={<NewButton href="/work-logs/new" />} />
      <WorkLogFilters />
      <WorkLogTable rows={rows} total={total} />
    </>
  );
}
```
In recent Next.js versions `params` and `searchParams` are Promises; follow the installed version.

## 9. Dates
```ts
// src/lib/dates.ts (signatures)
export function todayWib(): string;                       // 'YYYY-MM-DD' in Asia/Jakarta
export function formatDate(d: string): string;            // '16 Nov 2026'
export function formatDayName(d: string): string;         // 'Senin'
export function formatTime(t: string): string;            // '08:30' from 'HH:mm' or 'HH:mm:ss'
export function formatDateTime(iso: string): string;      // '16 Nov 2026, 08:30' for a timestamptz, shown in WIB
export function monthRange(d: string): { from: string; to: string };
export function addDays(d: string, n: number): string;
export function parseIsoDate(d: string): { year: number; month: number; day: number } | null;
export function isBeforeToday(d: string): boolean;        // d < todayWib()
```
Unit-test these, including the 17:00-24:00 UTC boundary (00:00-07:00 WIB) and month ends.

## 10. Testing (Vitest)
Test: `lib/dates.ts`, `lib/utils.ts`, every `schemas.ts` (valid + invalid cases), `features/issues/report-text.ts`, `features/auth/demo.ts`, `lib/excel/**` builders (assert headers and row counts on a built workbook in memory), import row mapping. Do not test UI snapshots. Test data is fictional and contains no patient identity.

## 11. Comments and size
Comments explain WHY, never WHAT. No section banners, no TODO, no emoji. File max ~200 lines, function ~40, component ~150. One exported component per file.

## 12. Git
One task = one branch or commit series. Do not commit `.env.local`.
