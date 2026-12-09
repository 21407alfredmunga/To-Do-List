# Database migrations

M1 adds timestamped SQL migrations for the schema described in `docs/ARCHITECTURE.md`. Each new table must include constraints, indexes, permissions, and RLS before it is exposed. Verify policy behavior with two users and direct requests, including attempted ownership changes. Document the exact local and hosted migration commands when the Supabase environment is configured.
