# To-Do List

A web app for private, account-based lists and tasks, based on the December 9, 2026 warm-up exercise brief.

**Status: local verification passed.** Accounts, private lists, and tasks pass the required flows against a local Supabase project. Deployment is still ahead. This is not yet a complete submission.

## Stack and hosting

- Next.js App Router, React, TypeScript, and plain CSS.
- Supabase Auth and PostgreSQL with row-level security (RLS).
- Planned hosting: Vercel for the app and Supabase for authentication and data. No services have been provisioned or deployed.
- GitHub Actions runs lint, types, unit tests, and the production build. Browser flows stay local because they need a database.

## Run locally

Install Node.js 22.13 or newer in the 22.x series and npm. If you use nvm, run `nvm install` then `nvm use`.

```bash
git clone https://github.com/21407alfredmunga/To-Do-List.git
cd To-Do-List
npm ci
cp .env.example .env.local
npm run dev
```

Before `npm run dev`, configure Supabase (the app does not start without it):

1. Create a project at [supabase.com](https://supabase.com/dashboard).
2. In **Project Settings → API**, copy the project URL and the **publishable** key into `.env.local` as `NEXT_PUBLIC_SUPABASE_URL` and `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY`. Never use the secret/service-role key.
3. In **Authentication → URL Configuration**, set the Site URL to `http://localhost:3000` and add `http://localhost:3000/auth/confirm` to the redirect URLs.
4. In **Authentication → Sign In / Providers → Email**, choose whether new users must confirm their email. With confirmation on, signup shows a "check your email" message and the link returns to `/auth/confirm`. With it off, signup logs the user in immediately.
5. In the SQL editor, run `supabase/migrations/20261210090000_create_lists_and_items.sql`. With the Supabase CLI linked to that project, `npx supabase db push --remote` applies the same file (see [`supabase/migrations/README.md`](supabase/migrations/README.md)).

Open [localhost:3000](http://localhost:3000). It redirects to `/login`, or to `/lists` when you are signed in. Never commit `.env.local` or secret keys.

```bash
npm test          # validation, secret handling, and isolation when Supabase is configured
npm run test:browser  # production build plus desktop and phone flows
npm run check     # lint, TypeScript, unit tests, and production build
npm start      # serve the production build after npm run check or npm run build
```

## Repository structure

```text
.github/             CI, issue templates, pull request template, milestone definitions
docs/                Architecture, roadmap, acceptance checks, deployment checklist
scripts/             GitHub milestone setup
src/
  app/               App Router pages, layout, and global styles
    (auth)/          Login and signup
    (workspace)/     Protected list routes
    auth/confirm/    Email confirmation and code exchange
  components/ui/     Shared UI
  features/          Authentication, list, and item modules
  lib/supabase/      Browser client, server client, and session refresh
supabase/migrations/ Lists, items, constraints, and RLS
tests/               Validation, isolation, secret checks, and browser flows
```

## Milestones

| Milestone | Outcome |
| --- | --- |
| M0 — Project foundation | Reproducible starter, repository structure, documentation, and CI |
| M1 — Authentication and data ownership | Accounts, persistent sessions, protected routes, schema, and RLS |
| M2 — List management | Create, rename, confirm deletion, and display only the user's lists |
| M3 — Item management | Add, edit, toggle, delete, distinguish done items, and count open items |
| M4 — Verification and usability | Two-account isolation, phone/desktop use, and required-flow verification |
| M5 — Deployment and submission | Verified HTTPS app, repository, final README, and seeded judge account |

See [GitHub milestones](https://github.com/21407alfredmunga/To-Do-List/milestones), [the roadmap](docs/MILESTONES.md), and [acceptance checks](docs/ACCEPTANCE.md). Due dates are intentionally unset because the brief does not specify a deadline.

Milestone definitions are tracked in `.github/milestones.json`. With GitHub CLI installed and authenticated (`gh auth login`), run `npm run milestones:sync`. It creates missing milestones in this repository, leaves existing ones unchanged, and does not assign deadlines.

## Submission status and known issues

- Live URL: **pending M5**.
- Repository: [21407alfredmunga/To-Do-List](https://github.com/21407alfredmunga/To-Do-List).
- README: local setup and the 2026-12-10 verification record are current. Update the live URL after deployment.
- Judge account: **pending M5**; create a dedicated account with open and done items and share its email/password through the submission channel, not source control.
- Signup, login, logout, list create/rename/delete, and task add/edit/toggle/delete are implemented. Apply the database migration before creating lists.
- Required flows, including two-account isolation, passed locally on 2026-12-10. See `docs/ACCEPTANCE.md`. The live URL has not been verified.
- Hosting availability through judging must be checked before submission.

## Development notes

Keep changes focused on the current milestone. Run `npm run check` before a pull request and record relevant [acceptance checks](docs/ACCEPTANCE.md). Optional features start only after every required behavior works on the public URL.

Architecture references: [Next.js installation](https://nextjs.org/docs/app/getting-started/installation) and [Supabase cookie-based server authentication](https://supabase.com/docs/guides/auth/server-side/creating-a-client?framework=nextjs).
