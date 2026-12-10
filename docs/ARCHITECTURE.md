# Architecture plan

Accounts, session cookies, and list management are implemented. Item editing and deployment remain ahead. This document defines the boundaries those features follow.

## Application

Use Next.js App Router for pages and server mutations, TypeScript for shared types, and plain CSS for responsive styling. Keep route composition in `src/app`, feature validation and actions in `src/features`, and shared presentation primitives in `src/components/ui`.

Planned routes: `/login`, `/signup`, `/lists`, and `/lists/[listId]`. Route groups organize files without adding URL segments. The root will redirect to login or lists once authentication exists. Route-group names alone do not enforce authentication.

## Authentication

Use Supabase Auth for password hashing and account storage. Create separate browser/server clients using `@supabase/ssr` when implementing M1. Persist and refresh sessions with cookies following the current Supabase/Next.js guidance. Verify the session with the auth service at protected boundaries; a browser flag or unchecked cookie is not authorization.

Protected page requests redirect signed-out visitors to `/login`. Data operations reject unauthenticated requests. Logout clears the session, invalidates protected UI, and prevents stale personal data from being shown. Do not share-cache user-specific responses. Require a verified identity in every server mutation and let RLS independently enforce ownership.

## Planned PostgreSQL schema

| Table | Fields | Constraints |
| --- | --- | --- |
| `auth.users` | Managed identity | Owned by Supabase Auth; application code never stores passwords |
| `public.lists` | `id`, `user_id`, `name`, `created_at`, `updated_at` | UUID primary key; non-null user FK; trimmed name length 1–100; user deletion cascades |
| `public.items` | `id`, `list_id`, `text`, `is_done`, `created_at`, `updated_at` | UUID primary key; non-null list FK; trimmed text length 1–500; done defaults false; list deletion cascades |

Index `lists.user_id` and `items.list_id`. Derive open counts from items where `is_done = false`; do not maintain a separate mutable counter initially. Apply all schema changes with versioned migrations. Generate database types from the applied schema rather than maintaining a second hand-written schema.

## Authorization rules

Enable RLS before exposing either table. Grant only the operations needed by authenticated users and no private-data access to anonymous users.

- Lists: SELECT/UPDATE/DELETE only where `user_id = auth.uid()`; INSERT/UPDATE must also check the resulting row still belongs to that identity. Set ownership from the verified session.
- Items: SELECT/UPDATE/DELETE only when the parent list belongs to `auth.uid()`; INSERT/UPDATE must check the resulting parent list is owned by that identity. An edited `list_id` cannot move an item to another account's list.
- All four operations require policies; UI filters and unguessable UUIDs are insufficient.
- The app must use the current user's session. Never use a service-role/secret key for user CRUD because it can bypass RLS.
- Check two-account isolation with direct requests as well as browser navigation. Test both the old row and resulting row during updates.

## Configuration and deployment

`.env.example` lists the future public Supabase project URL and publishable key. These identify the project; RLS and authentication protect its data. Keep actual environment files, any administrative secrets, and judge passwords out of version control. Configure production values through the hosting dashboard.

Vercel and Supabase are planned destinations; provisioning, configuration, migrations, and live verification belong to later milestones. Use HTTPS for the public app and API, configure exact production auth URLs, and confirm availability for judging.

References: [Next.js App Router setup](https://nextjs.org/docs/app/getting-started/installation), [Supabase SSR clients](https://supabase.com/docs/guides/auth/server-side/creating-a-client?framework=nextjs).
