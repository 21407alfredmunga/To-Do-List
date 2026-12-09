# Required acceptance checks

**Status: not executed; feature implementation is pending.** Record the build/commit, environment URL, date, browser, and result when these checks are run. A local pass does not establish a live pass; repeat every required flow on the deployed URL before submission.

Use two independent accounts (Alice and Bob) and a signed-out browser context. Never commit real passwords, tokens, or session cookies as evidence.

| ID | Requirement | Verification |
| --- | --- | --- |
| A1 | Signup | Register a new email/password and enter the app using the configured confirmation flow. |
| A2 | Login/logout | Log in with a registered account, log out, then verify protected navigation and requests no longer return data. |
| A3 | Persistent session | Reload and reopen the app while the session is valid; then verify expired sessions require login. |
| A4 | Protected pages | While signed out, open `/lists` and a known list URL directly; both redirect to login with no private data exposed. |
| A5 | Clear auth errors | Submit blank fields, wrong credentials, and a duplicate email; each shows a clear, usable error and no stack trace. |
| L1 | Create list | Create a named list; whitespace-only input is rejected; reload preserves it. |
| L2 | Rename list | Rename and reload; the new name remains. |
| L3 | Confirm deletion | Cancel deletion and retain the list; confirm deletion and remove the list and its items. |
| L4 | Own lists only | Alice sees all Alice's lists; Bob sees none of them and sees his own lists. |
| I1 | Add item | Add text to an owned list; reload preserves it; empty input is rejected. |
| I2 | Edit text | Edit an item and reload; the saved text remains. |
| I3 | Toggle completion | Mark open → done → open; every state persists after refresh. |
| I4 | Distinguish done | Done items have a clear visual distinction such as strikethrough and an accessible checked state. |
| I5 | Delete item | Delete an item and reload; it remains deleted. |
| I6 | Open counts | With two open/one done items, count is two; add, toggle, and delete items and verify counts on each affected list. |
| D1 | Server storage | Clear browser storage, log in again, and verify lists/items are retained. |
| D2 | Cross-device access | Log in in a separate browser/device and see the same saved data. |
| D3 | Isolation under tampering | As Bob, use Alice's list/item IDs in page URLs and direct SELECT/INSERT/UPDATE/DELETE requests. No private rows are returned or changed. Also attempt changing `user_id` and moving an item to Alice's `list_id`. Repeat anonymously. Verify Alice's records are unchanged. |
| S1 | Password handling | Confirm Supabase Auth handles passwords; inspect app schema, logs, and source for accidental plaintext password storage. |
| S2 | Secret handling | Review tracked files and build output for secret/service-role keys and committed environment files; verify user CRUD cannot bypass RLS. |
| S3 | HTTPS | Open the public HTTPS URL, verify secure API requests and no mixed-content failures. |
| U1 | Responsive UI | Complete signup, list creation, and item completion at 375px phone width and on desktop without horizontal overflow or hidden actions. |
| U2 | Discoverability | A first-time user can sign up, create a list, and tick an item without instructions; verify labels, focus order, and visible errors. |
| P1 | Reproducible setup | Follow README from a clean checkout through installation, configuration, migrations, checks, and startup. |
| P2 | Submission | Live URL, accessible repository, accurate README, and working judge credentials with mixed open/done data are supplied. |

M1 introduces database/auth integration checks; M2–M3 add mutation coverage; M4 adds browser regression coverage and completes this matrix. The initial CI performs static checks and a build only.
