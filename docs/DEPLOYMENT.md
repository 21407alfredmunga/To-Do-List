# Deployment and submission checklist

Planned hosts: Vercel (Next.js) and Supabase (Auth/PostgreSQL). Nothing is deployed yet. Run this checklist after the required features are implemented.

- [ ] Confirm the deadline and judging end date; select hosting that remains available for that period.
- [ ] Provision the Supabase project and configure authentication, confirmation-email delivery if enabled, and production site/redirect URLs.
- [ ] Apply the committed database migrations and verify constraints and RLS before adding real data.
- [ ] Import the GitHub repository into Vercel and select a compatible Node.js runtime.
- [ ] Configure environment values in hosting settings; keep secret keys out of source and browser bundles.
- [ ] Deploy a passing commit and record its public HTTPS URL and commit SHA.
- [ ] Run every check in `ACCEPTANCE.md` on that URL, including two-account direct-request isolation and cross-browser persistence.
- [ ] Verify HTTPS, auth redirects, and logout from a fresh browser session.
- [ ] Create a dedicated judge account with at least one list, one open item, and one done item. This account must have no administrator privileges or unrelated personal data.
- [ ] Share judge email/password through the designated submission channel; keep them out of the public repository.
- [ ] Update the README with the actual live URL, stack/hosting, complete local setup, and known issues.
- [ ] Confirm judges can access the source repository.
- [ ] Submit all four deliverables: live URL, repository link, README, and judge account.

Record deployment evidence here when available. Do not mark the exercise complete just because a build succeeds or a placeholder page is live.
