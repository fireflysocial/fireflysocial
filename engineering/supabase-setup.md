# Supabase setup: accounts and profiles

How to get the `profiles` table, its RLS policies and email-and-password sign-in running, first on your machine and then on the hosted project, so every new account's onboarding answers are stored in the database.

Written 2026-11-28 with the first migration, `supabase/migrations/20261128160027_create_profiles.sql`. Updated the same day when sign-in moved from emailed links to email and password, and for the second migration, `20261128210000_profiles_six_dimensions.sql`, which adds the six-dimension onboarding answers (favourite interests, planning style, ideal Saturday, the kind of connections wanted, things to try and the private "I've always wanted to…" wish) and replaces the old "walking in" options (a stored `daunting` answer is cleared, since no pilot has run).

## What the migration creates

| Object | What it does |
|--------|--------------|
| `public.profiles` | One row per account (`id` = `auth.users.id`, deleted with it). Holds the onboarding answers, each checked against the same option lists as `src/lib/profile.ts`. |
| 4 RLS policies | Owners can read, create, update and delete **their own** row. Nobody else can see any row. Anonymous visitors have no access at all. |
| `profiles_set_timestamps` trigger | Keeps `updated_at` current and `created_at` unchangeable. |
| `public.delete_my_account()` | In-app account deletion (App Store / Google Play requirement). Deletes the caller's auth user; the profile goes with it. The only `security definer` function, with the reason in the migration. |

Not stored, on purpose: last name, birthday or age, gender, sexuality, religion, ethnicity, workplace, school, socials, photos, location (CLAUDE.md §8).

## How saving works

1. The person creates an account with an email and a password of at least 8 characters (`supabase.auth.signUp`), or logs in with them (`supabase.auth.signInWithPassword`). "Confirm email" is off, so signing up signs straight in and Supabase creates the `auth.users` row; no email is sent. Nothing leaves the app, so it works the same on the web and inside the iOS and Android apps.
2. Onboarding answers stay on the device (`firefly.onboarding.v1`) while the person goes through the screens, so a reload doesn't lose them.
3. On the last screen the app **upserts** the `profiles` row (`src/data/account.ts`). Upsert means a retry after a dropped connection is always safe.
4. The app reads the row back on every launch, and keeps a copy on the device so it opens offline.

## 1. Local (your machine)

You need Docker Desktop (or OrbStack / Colima) running.

```sh
nvm use
npm install
npm run db:start        # starts local Supabase and applies every migration in supabase/migrations
npm run test:db         # pgTAP: RLS, constraints and delete_my_account (all must pass)
npm run db:types        # regenerates src/types/database.ts from the real schema
git diff src/types/database.ts   # commit any difference: CI fails if this file is stale
```

`npm run db:start` prints the local API URL and keys. To point the app at your local Supabase, put these in `.env.local` (git-ignored):

```sh
VITE_SUPABASE_URL=http://127.0.0.1:54321
VITE_SUPABASE_PUBLISHABLE_KEY=<the "Publishable key" (or anon key) that db:start printed>
```

Then `npm run dev`, open http://localhost:5173/app and create an account with any email and a password of 8 or more characters. Local Supabase already matches the hosted settings in `supabase/config.toml` (`[auth.email] enable_confirmations = false`, `minimum_password_length = 8`); after changing that file, run `npm run db:stop && npm run db:start`.

To check that a profile was saved: open Studio at http://127.0.0.1:54323, Table Editor, `profiles`.

After changing a migration you haven't merged yet: `npm run db:reset` rebuilds the local database from scratch.

## 2. Hosted project (once, by a project owner)

Do this only after the PR with the migration is reviewed and merged. Never run tests, seeds or resets against production (CLAUDE.md §7).

### 2a. Apply the migration

```sh
npx supabase login                         # opens the browser
npx supabase link --project-ref <project-ref>   # Dashboard > Project Settings > General
npx supabase db push --remote --dry-run    # shows which migrations would run: create_profiles (if not applied yet) and profiles_six_dimensions
npx supabase db push --remote              # applies them, in order
```

`--remote` matters: while the local Supabase is running, the CLI targets the local database by default (check the `Target:` line). If it says IPv6 isn't supported on your network, re-run `supabase link` once the project is healthy, or pass the **Session pooler** connection string from the dashboard's **Connect** button with `--db-url`.

Then confirm in the dashboard: Table Editor shows `profiles` with the RLS badge on, and Authentication > Policies lists the four `profiles:` policies.

### 2b. Email and password sign-in

Applied to the hosted project on 2026-11-28 through the Management API (the same settings as the dashboard). To check or redo them, in **Authentication > Sign In / Providers > Email**:

- **Enable Email provider:** on.
- **Confirm email:** **off**. With it on, a new account gets no session until the person opens a confirmation email, and the app shows "We couldn't sign you in right now".
- **Minimum password length:** 8 (matches `src/lib/password.ts` and `supabase/config.toml`).
- Leave **Password requirements** empty: length matters more than character rules.

**Authentication > URL Configuration** (Site URL and Redirect URLs, each ending in `/**`) isn't used by password sign-in, but keep it pointing at the app so any future auth email (a password reset, say) lands in the right place.

Trade-offs of not confirming emails, to revisit before a public launch: anyone can sign up with an address they don't own, and signing up says when an address already has an account. Accounts created with the old sign-in link have no password; on a pre-launch project the simplest fix is to delete them in **Authentication > Users** and sign up again.

### 2c. Email sending for real users

Sign-in sends no email today. Anything that does later (a password reset, confirming an address) needs more than Supabase's built-in email service, which is only for trying things out: it sends a handful of emails an hour and only to your project team's addresses. Before that, set up custom SMTP (**Authentication > Emails > SMTP Settings**). An email provider receives users' email addresses, so choosing one needs sign-off (CLAUDE.md §12) and a line in the app-store privacy answers.

### 2d. Point the app at it

In `.env.local`:

```sh
VITE_SUPABASE_URL=https://<project-ref>.supabase.co
VITE_SUPABASE_PUBLISHABLE_KEY=<Project Settings > API Keys > Publishable key>
```

Only the publishable key ever goes in the app. The secret / service-role key never goes in `src/`, a `VITE_` variable or the repo.

## 3. Checking it works end to end

1. `npm run dev`, open http://localhost:5173, tap **Get started**.
2. Enter your email and a password of 8 or more characters, then tap **Create account**.
3. Answer the onboarding screens and tap **Show my feed**.
4. In the dashboard, Table Editor > `profiles`: one row with your answers, `id` matching your user in Authentication > Users.
5. In the app, You > **Delete my account** > **Delete everything**: the user and the row are both gone.

## Later

- **Password reset.** "Forgot password" needs an email (`resetPasswordForEmail`), so custom SMTP (2c) and a deep link back into the native apps.
- **Phone sign-in.** v4 specifies phone number + one-time code. It needs an SMS provider (Twilio, MessageBird or Vonage) configured in Authentication > Providers > Phone, which receives users' phone numbers, so it needs sign-off first. The app's account layer (`src/data/account.ts`) is the only place that would change.
- **Adding an onboarding option** means a new migration that drops and re-adds the matching check constraint, never an edit to a merged migration.
- **Integration tests** for `src/data/account.ts` against local Supabase (engineering/quality-and-ci.md §3.4). Today it's tested against a fake HTTP server in Vitest, and the database rules in pgTAP.
