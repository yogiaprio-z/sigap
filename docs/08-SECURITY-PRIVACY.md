# 08 — Security and privacy

## Data rules
- The app must never store patient identity: name, medical record number (RM), birth date, address, or any photo/screenshot showing them. Use ticket numbers or internal references instead.
- Applies to real data, demo data, test data, seeds, logs, screenshots, and README images.
- Work-log text may describe a case generically ("pasien Hemodialisa tidak dapat diterbitkan SEP"). It must not include an identifier.
- Company/hospital internal data (internal IP addresses, passwords, network diagrams, configuration secrets) must not be stored either. Notes are for procedures and learning, not credentials.
- Anything written in an issue (text and photos) is readable by every programmer account. Keep issues free of identity and credentials.

## Approvals the owner must obtain (not a coding task)
- The employer agrees that work records (even without patient identity) are kept in a cloud project owned by the owner, and which provider and region.
- The employer agrees that the company or hospital name may be shown anywhere public (portfolio, README, screenshots).
- The hosting plan matches the use (Vercel Hobby is for personal, non-commercial use; check current terms or use a paid plan).
Record the answers somewhere outside the repo. Until they are answered, do not deploy publicly.

## Technical controls
| Area | Control |
|---|---|
| Auth | Supabase Auth email/password. Public sign-up disabled. Password changeable in the app (F17, min 12 characters) |
| Authorization | RLS on every table; role from `profiles.role`; users cannot change their own role (column grants in 0002) |
| Function access | `anon` and PUBLIC cannot execute any function except `health_ping()` (0002 and each migration, docs/04) |
| Keys | Only the anon/publishable key is used in the app. Service role key is never used or stored |
| Storage | Private bucket; folder = uploader uid; signed URLs with 60-300 s expiry; MIME and 2 MB limits; never overwritten |
| Input | Zod validation on client and server; text length caps equal DB check constraints |
| Output | React escapes by default; never use `dangerouslySetInnerHTML`; notes shown as plain text |
| Search | `ilike` patterns escaped with `escapeLike` |
| Photos | Re-encoded in the browser: no EXIF/GPS; privacy checkbox; black-box redaction |
| Headers | In `next.config`: `X-Content-Type-Options: nosniff`, `Referrer-Policy: strict-origin-when-cross-origin`, `Content-Security-Policy: frame-ancestors 'none'` (and `X-Frame-Options: DENY`), `Permissions-Policy: camera=(self), microphone=(), geolocation=()`. A full script/style CSP needs nonces with the App Router and is deliberately not part of this task list; add it only as its own tested task |
| Audit | `created_at`, `updated_at`, `created_by`; `issue_events` append-only |
| Secrets | `.env.local` ignored by git; only `.env.example` committed |

## Demo accounts (only if a demo project exists)
Demo users exist only in the separate demo Supabase project (docs/12). They are read-only at the database level, their credentials live in server-only env vars, and `loginAsDemo` signs out any account that is not flagged `is_demo`. A demo programmer can read every issue in its project, which is why the demo project must never hold real data. Changing a demo password through the app is refused (`requireUser`); anyone who learns the password could still change it through the Supabase Auth API, which only breaks the demo until the owner resets it in the dashboard, so keep the password secret even though the data is fictional.

## Photo privacy flow
Required checkbox before save, optional black-box redaction, private storage, programmer sees only issue photos. If a photo with patient identity is uploaded by mistake: delete it in the app (removes the storage object) and confirm in Supabase Storage that the object is gone.

## Backups
The Supabase free plan generally does not provide downloadable scheduled backups. Use Settings > Data > "Unduh cadangan data" (F20) at least monthly and the monthly Excel export; keep both in company-approved storage. Photos are not in the JSON backup; export them with Excel if you need them.

## Monthly housekeeping (owner)
- Download the backup (F20).
- In Supabase > Storage, glance at the `attachments` bucket size (free tier 1 GB). Orphan files (objects without a row after an interrupted delete) can be deleted by hand if found.

## Not covered yet (consider later, each as its own task)
Two-factor authentication (Supabase supports TOTP), a script/style Content-Security-Policy with nonces, idle-session timeout for shared computers, automatic orphan-file cleanup.

## Review checklist (before deploy)
- [ ] Approvals above answered
- [ ] RLS enabled on all tables (Supabase > Table Editor shows RLS on)
- [ ] Sign-ups disabled in Auth settings
- [ ] Logged in as programmer (if one exists): cannot read `work_logs` (returns empty) and cannot open other routes
- [ ] Bucket `attachments` is private
- [ ] `anon` cannot call functions: in the browser console of the deployed site, `rpc('current_user_role')` with no session is denied
- [ ] No real patient identity in any data or screenshot
- [ ] `.env.local` not in git history
- [ ] Production project has NO user with `is_demo = true` and no `DEMO_*` env vars
- [ ] If a demo project exists: checklist in docs/12 section 5 passed
