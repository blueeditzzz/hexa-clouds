# HexaClouds — GitHub Pages (static) build

This folder is a **standalone, static-export Next.js project** prepared for hosting on
**GitHub Pages**. All server-only features from the original Node.js project (admin
panel, source editor, backups, image upload, local JSON store) are intentionally
excluded. Authentication and per-user data are handled by **Supabase Auth** with
**Row Level Security (RLS)**.

> Placeholder values are used throughout. Replace `OWNER`, `REPO`, and the Supabase
> URL/key with your own before deploying.

## Features preserved

- All public pages: home, about, plans, VPS hosting, game hosting, infrastructure,
  status, contact, terms, privacy, refund policy.
- Cinematic intro, 3D/animation assets, fonts, images, responsive layouts.
- Supabase Auth: registration, email verification, login, logout, password reset,
  session persistence.
- Protected dashboard: profile, support tickets, notifications, announcements.
- Contact form writes to Supabase (`contact_messages`).

## Prerequisites

- Node.js 20+ and npm.
- A Supabase project (free tier is enough).
- A GitHub repository for the site.

## 1. Create the Supabase project

1. Create a new project at <https://supabase.com>.
2. Copy **Project URL** and the **Publishable (anon) key** from
   *Project Settings → API*.
3. Never use or expose the **secret / service-role key** in this project. If a
   secret key was ever shared, rotate it immediately in
   *Project Settings → API Keys*.

## 2. Run the database migration

1. Open *Supabase Dashboard → SQL Editor → New query*.
2. Paste the contents of `supabase/migrations/0001_init.sql` and click **Run**.
3. The migration creates `profiles`, `notifications`, `tickets`,
   `contact_messages`, `announcements`, RLS policies, triggers, and seed data.
   It is idempotent and safe to re-run.

## 3. Configure Supabase Auth email (SMTP + redirect URLs)

### Redirect URLs

In *Authentication → URL Configuration*:

- **Site URL**: `https://OWNER.github.io/REPO` (or your custom domain).
- **Redirect URLs** (add all that apply):
  - `https://OWNER.github.io/REPO/auth/callback`
  - `https://OWNER.github.io/REPO/auth/callback?next=/reset-password`
  - `http://localhost:3000/auth/callback` (for local dev)

### Email templates / SMTP

- Supabase sends the verification and reset emails itself by default. For
  production, configure a custom SMTP provider in
  *Project Settings → Auth → SMTP Settings* (sender name, host, port, username,
  password). Keep SMTP credentials only in Supabase; never commit them.
- Enable email confirmation: *Authentication → Providers → Email → Confirm email*.

## 4. Local setup

```bash
cd HEXACLOUDS-GITHUB-READY
cp .env.example .env.local
# Edit .env.local:
#   NEXT_PUBLIC_SUPABASE_URL=https://YOUR-PROJECT-REF.supabase.co
#   NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY=sb_publishable_...
#   NEXT_PUBLIC_BASE_PATH=/REPO        (or empty for a user site / custom domain)
#   NEXT_PUBLIC_SITE_URL=https://OWNER.github.io/REPO
npm install
npm run typecheck
npm run build
npm run preview   # serves out/ on http://localhost:4173
```

For local dev with the dev server: `npm run dev` (runs on `127.0.0.1:3000`).

> On Windows (Git Bash), environment variables starting with `/` (such as
> `/REPO`) may be rewritten by MSYS. Use a `.env.local` file instead of
> inline env vars, or run with `MSYS2_ARG_CONV_EXCL='*'`.

## 5. GitHub repository and Pages

1. Create a new GitHub repository (e.g. `REPO`) and push this folder's contents
   to the `main` branch.
2. In the repository: *Settings → Secrets and variables → Actions → Variables*,
   add:
   - `NEXT_PUBLIC_SUPABASE_URL`
   - `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY`
   - (optional) `NEXT_PUBLIC_SITE_URL`
3. *Settings → Pages → Source*: select **GitHub Actions**.
4. Push to `main` (or run the workflow manually). The workflow in
   `.github/workflows/deploy.yml` builds and deploys `out/`.

The workflow computes the base path automatically:
- Project site (`OWNER.github.io/REPO`) → base path `/REPO`.
- User site (`OWNER.github.io`) → no base path.

## 6. Testing

- Open the deployed URL and confirm the home page loads with styles and images.
- Register a new account; a verification email should arrive.
- Click the verification link; you should land on `/auth/callback` and then be
  able to sign in.
- Sign in and open `/dashboard`: profile, notifications, and announcements
  should load.
- Create a support ticket (requires a verified email).
- Submit the contact form.
- Request a password reset and complete it via the email link.
- Confirm that an unauthenticated visit to `/dashboard` redirects to
  `/login?next=/dashboard`.

## Security notes

- Only the **publishable (anon) key** is used in the browser. RLS protects all
  tables; users can read/write only their own rows.
- The secret/service-role key and SMTP credentials are never stored in this
  repository.
- Rotate any secret key that was ever shared in chat, email, or logs.

## What stays in the original project

The admin panel, source editor, backups, image upload, and the local JSON store
remain in the original Node.js project and are not part of this static site.
"