# 11 — Deployment

Right now there is one project: yours, with you as the only operator. A programmer account and a demo project are added later, only if you want them (sections at the end).

## Before the first deploy
Answer the approvals in docs/08 (employer agrees to the data being hosted there, hosting plan matches the use). Until then run only locally.

## Supabase
1. Create project, region Southeast Asia (Singapore). Save the database password.
2. SQL Editor: run `0001` -> `0006`, then `seed/01` and `seed/02` (order in docs/04). Do NOT run `seed/03_demo_data.sql` (demo only). If you ran an older version of these files while testing and have no real data, read `supabase/dev_reset.sql` first.
3. Authentication > Sign In / Providers: keep Email enabled and turn OFF "Allow new users to sign up". Users are created manually in step 4.
4. Authentication > Users > Add user: create yourself (strong password, at least 12 characters, auto confirm). The first user is an `operator` automatically; no SQL is needed.
5. Authentication > URL Configuration: Site URL = your Vercel URL; add `http://localhost:3000` to redirect URLs for local dev.
6. Project Settings > API: copy Project URL and anon/publishable key. Never copy the service role key anywhere.

## Local
`cp .env.example .env.local`, fill the two Supabase values, `npm run dev`.

## Vercel
1. Push the repo to GitHub. Vercel > Add New Project > import it (framework Next.js autodetected).
2. Environment Variables: `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY`, `NEXT_PUBLIC_SITE_URL` (the production URL). No `DEMO_*` variables.
3. Settings > Functions > Region: Singapore (`sin1`) to be close to Supabase.
4. Deploy. Every push to `main` redeploys; branches get preview URLs.
5. Check the plan terms and function limits (docs/02) before relying on Excel export with photos.

## Keep-alive (free Supabase pauses after ~1 week idle)
GitHub Actions workflow `.github/workflows/keepalive.yml` runs daily (cron) and `curl`s `<site>/api/health`. The route calls `rpc('health_ping')`. Store the site URL as a repository variable, not a secret key. Daily use keeps the project awake too; the workflow is the safety net for holidays.

## After deploy
Run the checklist in docs/08. Log in and verify the dashboard, one activity with a photo, and an Excel export. Download a backup (F20) once to see that it works.

## Adding a programmer later
1. Authentication > Users > Add user (auto confirm) with the programmer's email and a strong password; send the password through a channel you trust.
2. SQL Editor: `update public.profiles set role = 'programmer' where id = '<that user's uuid>';` (the uuid is in the Users list).
3. The programmer signs in and lands on Kendala. They can read every issue and its photos, reply, and change their own name and password. They cannot see activities, notes, tasks, coordinations or analyses.
4. Before inviting: make sure existing issues contain no patient identity or credentials (docs/08), and that the employer agrees the programmer sees these issues.
5. To remove access: delete the user in Authentication > Users.

## Demo deployment (optional, for a portfolio)
Full steps in `docs/12-DEMO-MODE.md` section 4. In short: a SECOND Supabase project, migrations 0001-0006, seeds 01-02, two users, `seed/03_demo_data.sql`, and a second Vercel project with that project's `NEXT_PUBLIC_*` values plus the four `DEMO_*` variables. The real project never gets `DEMO_*`.
