import type { Metadata } from "next";
import { AuthForm } from "@/features/auth/auth-form";
import { safeNextPath } from "@/features/auth/validation";
import { SetupRequired } from "@/components/ui/setup-required";
import { isSupabaseConfigured } from "@/lib/supabase/env";

export const metadata: Metadata = { title: "Log in" };

export default async function LoginPage({
  searchParams,
}: {
  searchParams: Promise<{ next?: string; error?: string }>;
}) {
  if (!isSupabaseConfigured()) return <SetupRequired />;

  const params = await searchParams;
  const initialError =
    params.error === "confirm" ? "That confirmation link is invalid or expired. Try again." : null;

  return (
    <section className="welcome-card" aria-labelledby="login-title">
      <p className="eyebrow">Welcome back</p>
      <h1 id="login-title">Log in</h1>
      <p className="intro">Use the account that owns your lists.</p>
      <AuthForm mode="login" nextPath={safeNextPath(params.next)} initialError={initialError} />
    </section>
  );
}
