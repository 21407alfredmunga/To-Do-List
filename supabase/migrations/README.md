# Database migrations

`20261210090000_create_lists_and_items.sql` creates lists and items with constraints, indexes, grants, and row-level security.

Apply it in the Supabase SQL editor, or from a linked project:

```bash
supabase db push
```

Verify policy behavior with two users and direct requests, including attempted ownership changes. Do not point destructive checks at a production or judge account.
