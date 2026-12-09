# Supabase integration

M1 adds separate browser/server clients and generated database types. Use `@supabase/ssr` with the project URL and publishable key from `.env.local`. Add session refresh and verified authentication boundaries following current Supabase guidance. Do not introduce a service-role client for user data operations.
