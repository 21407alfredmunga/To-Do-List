# Verification strategy

`npm test` checks validation, secret handling, and the two-account isolation script. Isolation skips unless `.env.local` has a Supabase URL and publishable key, and the project must allow signup without email confirmation. `npm run test:browser` builds the app, serves that production build, and runs the Playwright flows at desktop and 375px phone width against the same project. `npm run check` runs the unit tests with lint, types, and the production build. It does not start a browser or a database.

- Browser coverage: signup, login, logout, invalid session, direct navigation, list and task changes, deletion cancel, a second browser, and another account.
- Deployment: repeat `docs/ACCEPTANCE.md` on the public HTTPS URL (M5).

Use an isolated test database and dedicated users. `npx supabase@2.75.0 start` brings up the local stack from `supabase/config.toml` (email confirmation is off) and prints the URL and publishable key for `.env.local`. Store CI secrets in GitHub settings, never in fixtures. Do not run destructive tests against judge or production accounts.
