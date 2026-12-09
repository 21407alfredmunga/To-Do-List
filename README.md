# To-Do List

A web app for private, account-based lists and tasks, based on the December 9, 2026 warm-up exercise brief.

**Status: authentication in progress (M1).** Email/password accounts and a protected workspace work against a Supabase project. Persistent lists, items, and deployment are still to be implemented. This is not yet a complete submission.

## Stack and hosting

- Next.js App Router, React, TypeScript, and plain CSS.
- Planned: Supabase Auth and PostgreSQL with row-level security (RLS).
- Planned hosting: Vercel for the app and Supabase for authentication and data. No services have been provisioned or deployed.
- GitHub Actions checks linting, types, and the production build.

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

Open [localhost:3000](http://localhost:3000). It redirects to `/login`, or to `/lists` when you are signed in. Never commit `.env.local` or secret keys.

```bash
npm run check  # lint, TypeScript, and production build
npm start      # serve the production build after npm run check or npm run build
```

## Repository structure

```text
.github/             CI, issue templates, pull request template, milestone definitions
docs/                Architecture, roadmap, acceptance checks, deployment checklist
scripts/             GitHub milestone setup
src/
  app/               App Router pages, layout, and global styles
    (auth)/          Reserved for login and signup routes
    (workspace)/     Reserved for protected list routes
  components/ui/     Shared accessible UI components
  features/          Authentication, list, and item feature modules
  lib/supabase/      Reserved for browser and server Supabase clients
supabase/migrations/ Versioned schema and RLS migrations (to be implemented)
tests/               Test strategy; integration and browser suites come with features
```

Folders with a README document their intended responsibility; they do not contain working features yet.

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
- README: foundation setup complete; update after implementation and deployment.
- Judge account: **pending M5**; create a dedicated account with open and done items and share its email/password through the submission channel, not source control.
- Signup, login, logout, persistent cookie sessions and the protected `/lists` route are implemented (M1, in progress). Lists, items, the database migration and automated behavior tests are not implemented yet.
- Hosting availability through judging must be checked before submission.

## Development notes

Keep changes focused on the current milestone. Run `npm run check` before a pull request and record relevant [acceptance checks](docs/ACCEPTANCE.md). Optional features start only after every required behavior works on the public URL.

Architecture references: [Next.js installation](https://nextjs.org/docs/app/getting-started/installation) and [Supabase cookie-based server authentication](https://supabase.com/docs/guides/auth/server-side/creating-a-client?framework=nextjs).
