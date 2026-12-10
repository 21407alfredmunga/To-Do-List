# Database migrations

`20261210090000_create_lists_and_items.sql` creates lists and items with constraints, indexes, grants, and row-level security.

Apply it once per Supabase project, either way:

- **SQL editor:** paste the file into **SQL Editor → New query** and run it. Running it twice fails with "relation already exists".
- **Supabase CLI** (tracks which migrations a project has):

  ```bash
  npx supabase login
  npx supabase link --project-ref <project-ref>   # the subdomain of your Supabase URL; asks for the database password
  npx supabase db push --remote --dry-run          # preview
  npx supabase db push --remote                    # apply
  ```

  CLI 3.x pushes to a local stack unless `--remote` is given. Use one method per project: the CLI does not know about files applied through the SQL editor.

Verify policy behavior with `npm test` (two-account isolation). Do not point destructive checks at a production or judge account.
