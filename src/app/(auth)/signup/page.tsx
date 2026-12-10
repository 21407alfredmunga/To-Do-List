import type { Metadata } from "next";
import { AuthForm } from "@/features/auth/auth-form";
import { SetupRequired } from "@/components/ui/setup-required";
import { isSupabaseConfigured } from "@/lib/supabase/env";

export const metadata: Metadata = { title: "Create account" };

export default function SignupPage() {
  if (!isSupabaseConfigured()) return <SetupRequired />;

  return (
    <section className="welcome-card" aria-labelledby="signup-title">
      <p className="eyebrow">Start fresh</p>
      <h1 id="signup-title">Create an account</h1>
      <p className="intro">Your lists stay private to this account.</p>
      <AuthForm mode="signup" />
    </section>
  );
}
