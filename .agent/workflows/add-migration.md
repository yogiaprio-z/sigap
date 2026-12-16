---
description: Add a database change safely
---
# /add-migration <what changes>

1. Read `docs/04-DATABASE.md`, `docs/05-CODING-STANDARDS.md` section 4 and `.agent/rules/03-database-supabase.md`.
2. Create `supabase/migrations/NNNN_name.sql` with the next number. Never edit older files the owner has applied.
3. New table: RLS, policies for operator and (if needed) programmer, `revoke all ... from anon`, explicit grants, the three `demo_block_*` policies, indexes for foreign keys and filter columns, `updated_at` trigger if the table has `updated_at`. New function: `set search_path = ''`, then revoke from `public, anon` and grant to `authenticated`.
4. Update `docs/04-DATABASE.md` (table summary, RLS matrix, RPC list) in the same change.
5. Tell the user to run the SQL in the Supabase SQL Editor, then run `npm run db:types`. Do not run it yourself.
6. Update affected `schemas.ts` / `queries.ts`, then run typecheck and lint.
