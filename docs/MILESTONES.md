# Delivery milestones

Source brief: To-Do List Web App, December 9, 2026, Sami Amegavi.

Implement milestones in order. M0 initializes the project; M1–M5 deliver the complete app. No deadline or judging end date was supplied, so neither is invented here. The tracked GitHub milestone definitions are in [`.github/milestones.json`](../.github/milestones.json).

## M0 — Project foundation

- Runnable Next.js/TypeScript starter and committed dependency lockfile.
- Feature folders, environment example, secret exclusions, and local setup instructions.
- CI for lint, type checking, and production build.
- Roadmap, acceptance matrix, and deployment checklist.

Exit: a clean checkout can run `npm ci`, `npm run check`, and `npm run dev`; the initial source and milestones are on GitHub.

## M1 — Authentication and data ownership

Depends on M0. Covers A1–A5 and D1–D3.

- Provision Supabase and document a reproducible local/development setup.
- Commit migrations for lists, items, constraints, indexes, and RLS policies.
- Implement signup, login, logout, cookie sessions, and session refresh/expiry.
- Show empty-field, wrong-credential, and duplicate-account errors clearly.
- Protect every list route and data operation; never trust browser-supplied ownership.
- Add integration checks using two users, guessed IDs, and direct data requests.

Exit: real accounts can authenticate; refresh preserves a valid session; anonymous requests and another account cannot read or mutate private data. Verify duplicate-signup behavior with the chosen Supabase email-confirmation settings.

## M2 — List management

Depends on M1. Covers L1–L4, D1–D3.

- Create named lists with validation and clear error states.
- Rename lists.
- Confirm before deleting a list and its items; cancellation changes nothing.
- Display all and only the current user's lists, including an empty state.

Exit: CRUD persists across reloads and a second browser; direct requests cannot read or mutate another account's lists.

## M3 — Item management

Depends on M2. Covers I1–I6, D1–D3.

- Add and edit item text with validation.
- Mark done and open again, with visibly different done styling.
- Delete items.
- Show accurate open counts on every list after all relevant mutations.

Exit: each action persists and counts remain correct after reload; item IDs and list IDs cannot bypass ownership checks.

## M4 — Verification and usability

Depends on M3. Covers all acceptance IDs with emphasis on D3, S1–S3, and U1–U2.

- Automate core browser flows and two-account database isolation checks.
- Verify session expiry/logout, direct navigation, failure states, and concurrent browsers.
- Verify phone and desktop layouts, form labels, keyboard focus, and error announcements.
- Audit credential handling, production access policies, and dependency findings.
- Run the full acceptance matrix and resolve required-feature failures.

Exit: all required flows pass in a deployment candidate and the evidence is recorded. No stretch work until this gate passes.

## M5 — Deployment and submission

Depends on M4. Covers P1–P2, S3, and every functional requirement on the live URL.

- Configure Vercel and Supabase environment values and production auth URLs.
- Apply migrations and verify HTTPS, RLS, cross-browser persistence, and logout on the live deployment.
- Check the hosting plan stays available through the judging period.
- Create a judge account with a named list containing both open and done items.
- Update the README with actual hosting, the live URL, setup, and known issues.
- Submit the live URL, source repository link, README, and judge credentials.

Exit: a judge can open the public HTTPS URL, sign in, and use every required feature without local installation.

## Optional backlog

After M5's required checks pass: due dates/overdue indicators; drag reordering; All/Open/Done filters and clear completed; password reset/social login; sharing; fuller accessibility coverage; dark mode. Sharing requires a deliberate authorization-policy change and new isolation tests.
