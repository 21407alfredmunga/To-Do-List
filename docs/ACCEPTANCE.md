# Required acceptance checks

**Status: local pass on 2026-12-10. A live pass is still required before submission.**

## Evidence

| | |
| --- | --- |
| Date | 2026-12-10 |
| Git | Checked on the tree that added item management and browser verification, parent `669e86b`. |
| App | Production build (`npm run build && npm run start`) at `http://127.0.0.1:3000` |
| Data | Local Supabase API at `http://127.0.0.1:54321`, email confirmation off, migration `20261210090000_create_lists_and_items.sql` applied |
| Browser | Playwright 1.65.2 with Chromium, desktop 1280×800 and phone 375×812 |
| Commands | `npm test` (validation, secret scan, and two-account isolation); `npm run test:browser` (14 passed); `npm audit` (0 vulnerabilities across 207 packages) |

S3, P1, and P2 were not run. There is no public HTTPS URL. Repeat every required flow on the deployed URL during M5. Expired-session behavior was checked by replacing the auth cookie with an invalid value; the one-hour token lifetime was not waited out.

Use two independent accounts (Alice and Bob) and a signed-out browser context. Never commit real passwords, tokens, or session cookies as evidence.

| ID | Requirement | Verification | Local result |
| --- | --- | --- | --- |
| A1 | Signup | Register a new email/password and enter the app using the configured confirmation flow. | Pass. Confirmation was off, so signup entered `/lists` with a session. |
| A2 | Login/logout | Log in with a registered account, log out, then verify protected navigation and requests no longer return data. | Pass. |
| A3 | Persistent session | Reload and reopen the app while the session is valid; then verify expired sessions require login. | Pass for reload. An overwritten auth cookie redirects to login. Token expiry was not waited out. |
| A4 | Protected pages | While signed out, open `/lists` and a known list URL directly; both redirect to login with no private data exposed. | Pass. |
| A5 | Clear auth errors | Submit blank fields, wrong credentials, and a duplicate email; each shows a clear, usable error and no stack trace. | Pass. Blank field errors use `role="alert"`. |
| L1 | Create list | Create a named list; whitespace-only input is rejected; reload preserves it. | Pass. |
| L2 | Rename list | Rename and reload; the new name remains. | Pass. |
| L3 | Confirm deletion | Cancel deletion and retain the list; confirm deletion and remove the list and its items. | Pass. |
| L4 | Own lists only | Alice sees all Alice's lists; Bob sees none of them and sees his own lists. | Pass. Bob does not see Alice's list and can create his own. |
| I1 | Add item | Add text to an owned list; reload preserves it; empty input is rejected. | Pass. |
| I2 | Edit text | Edit an item and reload; the saved text remains. | Pass. |
| I3 | Toggle completion | Mark open → done → open; every state persists after refresh. | Pass. |
| I4 | Distinguish done | Done items have a clear visual distinction such as strikethrough and an accessible checked state. | Pass. Checked state and line-through on the task text. |
| I5 | Delete item | Delete an item and reload; it remains deleted. | Pass. |
| I6 | Open counts | With two open/one done items, count is two; add, toggle, and delete items and verify counts on each affected list. | Pass on the list page and the index. |
| D1 | Server storage | Clear browser storage, log in again, and verify lists/items are retained. | Pass. Logout and a fresh login showed the saved list. |
| D2 | Cross-device access | Log in in a separate browser/device and see the same saved data. | Pass. A second browser context saw the same list. |
| D3 | Isolation under tampering | As Bob, use Alice's list/item IDs in page URLs and direct SELECT/INSERT/UPDATE/DELETE requests. No private rows are returned or changed. Also attempt changing `user_id` and moving an item to Alice's `list_id`. Repeat anonymously. Verify Alice's records are unchanged. | Pass. Browser URL and `tests/isolation.test.ts`. |
| S1 | Password handling | Confirm Supabase Auth handles passwords; inspect app schema, logs, and source for accidental plaintext password storage. | Pass. Schema has no password column. Source scan found no password logging. |
| S2 | Secret handling | Review tracked files and build output for secret/service-role keys and committed environment files; verify user CRUD cannot bypass RLS. | Pass locally. No tracked env files or service-role key in `src`. `npm audit` reported 0 vulnerabilities. No production project exists yet. |
| S3 | HTTPS | Open the public HTTPS URL, verify secure API requests and no mixed-content failures. | Not run. M5. |
| U1 | Responsive UI | Complete signup, list creation, and item completion at 375px phone width and on desktop without horizontal overflow or hidden actions. | Pass at 375×812 and 1280×800. |
| U2 | Discoverability | A first-time user can sign up, create a list, and tick an item without instructions; verify labels, focus order, and visible errors. | Pass. Email, Password, and Log in are labeled. Tab order is email, password, then Log in. |
| P1 | Reproducible setup | Follow README from a clean checkout through installation, configuration, migrations, checks, and startup. | Not run as a clean checkout. M5. |
| P2 | Submission | Live URL, accessible repository, accurate README, and working judge credentials with mixed open/done data are supplied. | Not run. M5. |

M1 introduces database/auth integration checks; M2–M3 add mutation coverage; M4 adds browser regression coverage and completes this matrix. The initial CI performs static checks and a build only.
