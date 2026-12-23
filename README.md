# Tupa app

Finnish household contract tracker (`app.tupa.fi`). React + TypeScript + Vite + Tailwind v4, Supabase (EU) for auth, Postgres and storage, deployed on Vercel.

v1 scope so far: email and password accounts, first-run steps for adding contracts, document upload, manual contract entry, dashboard sorted by next deadline. AI extraction and reminder emails come later.

## Preview without a database

```bash
npm install
npm run dev             # then open http://localhost:5173/demo.html
```

`demo.html` runs the first-run steps and the dashboard. Nothing you type is saved. No Docker or Supabase needed. To try it on a phone in the same Wi-Fi, run `npm run dev -- --host` and open the Network address it prints, with `/demo.html` at the end.

## Local setup

Requirements: Node 22+, Docker (for local Supabase), [Supabase CLI](https://supabase.com/docs/guides/local-development/cli/getting-started).

```bash
npm install
supabase start          # starts local Postgres/Auth/Storage and applies supabase/migrations
supabase status         # prints API URL and anon key
cp .env.example .env.local   # fill in VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY from `supabase status`
npm run dev             # http://localhost:5173
```

Create an account with any email. Locally, confirmation and password reset emails are not sent; open the Mailpit/Inbucket URL shown by `supabase status` (usually http://127.0.0.1:54324) and click the link there.

After changing a migration: `supabase db reset` (recreates the local DB from `supabase/migrations`).

Other scripts: `npm run build` (typecheck + build), `npm run lint`.

## Hosted Supabase (EU) + Vercel

1. Create the Supabase project in an EU region (Frankfurt or Stockholm).
2. `supabase link --project-ref <ref>` then `supabase db push` to apply migrations (this also creates the private `contracts` storage bucket).
3. Supabase → Authentication → URL Configuration: Site URL `https://app.tupa.fi`; add `http://localhost:5173` to redirect URLs if you test against the hosted project locally.
4. Supabase → Authentication: keep email confirmation on, set the minimum password length to 10, and add your own SMTP sender. Without it Supabase only emails your project's team members. Allow `https://app.tupa.fi/**` as a redirect URL.
5. Vercel: set `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY`. `vercel.json` rewrites all routes to the SPA.

## Structure

```
supabase/migrations/   schema, RLS policies, storage bucket + policies
src/i18n/              fi.ts (default) and en.ts — en.ts defines the shape, fi.ts is type-checked against it
src/auth/              session provider, RequireAuth route guard
src/lib/               supabase client, types, file checks, deadline sorting, config
src/components/        ContractForm, Onboarding, Dashboard: no database access, shared with demo.html
src/index.css          colours for light and dark mode, animations
src/pages/             Login, NewPassword, Welcome (first run), Contracts, Upload, NewContract
```

## Data rules worth knowing

- **RLS on every table**: rows are visible only to `user_id = auth.uid()`. `reminders` is read-only for clients (service role writes it later). A contract can only reference the user's own document.
- **Storage**: private bucket `contracts`, objects at `{user_id}/{document_id}`; the first path segment must equal `auth.uid()`. Bucket limits: 10 MB, PDF/JPG/PNG/HEIC.
- **Dedupe**: the client hashes the file (SHA-256) and checks `documents` first; `unique (user_id, sha256)` is the backstop.
- **`notice_deadline`** is computed by a database trigger on insert/update: `end_date − notice_period_days` for fixed-term and auto-renewing contracts, `null` for open-ended. The client never writes it.
- **Next deadline** in the list: the first date still ahead of the campaign end (minus the notice period for open-ended contracts) and `notice_deadline`, else `end_date`. Contracts without one sort last.
- **Prices**: `price_amount` is per bill (`billing_interval_months`), except for spot electricity, where it is the base fee per month.
- **First run**: `profiles.onboarded_at` is null until the user finishes the first-run steps.
- **Free tier**: `FREE_CONTRACT_LIMIT` (5, in `src/lib/config.ts`) active contracts. Enforced in the UI only (upload/new-contract forms are replaced by an upgrade message); there is no database limit yet.
- **Dark mode** follows the device until the user picks a theme (`tupa:theme` in the browser, same as the landing page). `public/theme-init.js` applies it before the page is drawn.
