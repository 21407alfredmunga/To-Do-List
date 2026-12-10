# Supabase integration

Browser and server clients use `@supabase/ssr` with the project URL and publishable key from `.env.local`. `src/proxy.ts` refreshes the session and redirects signed-out visitors away from `/lists`. Do not add a service-role client for user data operations. Regenerate `database.types.ts` from the applied schema when the database changes.
