# Verification strategy

The foundation has lint, type, and build checks (`npm run check`), but no automated feature tests yet. Add tests with the features they verify:

- Integration: authenticated database operations, anonymous denial, ownership enforcement, parent-list checks, validation, and open counts (M1–M3).
- Browser: signup/login/logout, refresh persistence, list/item CRUD, confirmation cancellation, mobile navigation, and keyboard form use (M4).
- Deployment: repeat `docs/ACCEPTANCE.md` on the public HTTPS URL (M5).

Use an isolated test database and dedicated users. Store CI secrets in GitHub settings, never in fixtures. Do not run destructive tests against judge or production accounts.
