# Rule 03 — Database and Supabase
Activation: Glob `supabase/**,src/features/**/queries.ts,src/features/**/actions.ts,src/lib/supabase/**`

- Source of truth: `supabase/migrations/*.sql` and `docs/04-DATABASE.md`. TypeScript types come from `npm run db:types`.
- Change schema = new migration file `NNNN_short_name.sql` (next number, lowercase snake). Never edit a migration the owner has applied. SQL style: `docs/05` section 4.
- Every new table, in the same migration: primary key, RLS enabled, policies per role, `revoke all ... from anon`, explicit `grant ... to authenticated`, indexes on foreign keys and filter columns, `updated_at` + trigger when applicable, `created_by uuid not null default auth.uid()` when user-owned, and the three `demo_block_insert/update/delete` restrictive policies (copy 0006) when users can write to it.
- Every new function: `set search_path = ''`, explicit `security invoker`/`definer`, then `revoke execute ... from public, anon;` and `grant execute ... to authenticated;`. `anon` may execute only `health_ping()`.
- Business dates in SQL use `public.today_wib()`, never `current_date`. Rules that must always hold (resolved date, task completion, escalation target) are constraints/triggers, not application code: do not set `resolved_date`, `completed_at` or `created_by` from TypeScript.
- Use the typed client: `createClient<Database>()` from `@/lib/supabase/server` (Server Components, Actions, Route Handlers) or `@/lib/supabase/client` (browser, only for Storage upload).
- NEVER use the service role key. It must not appear in code, `.env.example`, or docs. All access goes through the signed-in user and RLS.
- In list queries select explicit columns, not `*`. Use `.range()` for pagination. Use `.maybeSingle()` when zero rows is valid, `.single()` only when the row must exist.
- **Row limit**: Supabase returns at most 1000 rows per request. A query that must return everything (export, backup, import duplicate check) loops `.range(offset, offset + 999)` until a short page. Never assume a plain `.select()` returns all rows.
- Filters from the URL are validated with Zod first, then applied. For text search use `.ilike()` with `%` and `_` escaped (`escapeLike` in `lib/utils.ts`).
- Joins use PostgREST embedding, for example `.select('id, log_date, unit:units(name), category:activity_categories(name,color)')`. Type the result from `Database` helpers or an explicit type in `types.ts`.
- Writes: validate with Zod, then insert/update. Never trust ids coming from the client without RLS protecting them.
- Aggregates for the dashboard use the RPC functions (0004, 0006); do not aggregate in JavaScript over fetched rows.
- Storage: bucket `attachments`, private. Path = `<user_id>/<yyyy>/<mm>/<uuid>.<ext>`. Upload from the browser (do not stream files through Vercel). Display via signed URLs created on the server with short expiry (60 to 300 seconds). Objects are never overwritten (no UPDATE policy): replacing a file = upload new path, update the row, delete the old object. Delete the storage object if the follow-up DB insert fails.
- Dates stay `YYYY-MM-DD` strings between DB and UI.
