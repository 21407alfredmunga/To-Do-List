"use server";

import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { isSupabaseConfigured } from "@/lib/supabase/env";
import { createClient } from "@/lib/supabase/server";
import { mapAuthError, parseCredentials, safeNextPath, type AuthFormState } from "./validation";

function unavailable(): AuthFormState {
  return {
    error: "Accounts are not available until Supabase is configured.",
    message: null,
  };
}

async function appOrigin(): Promise<string> {
  const configured = process.env.NEXT_PUBLIC_SITE_URL?.replace(/\/$/, "");
  if (configured) return configured;
  const headerStore = await headers();
  const host = headerStore.get("x-forwarded-host") ?? headerStore.get("host");
  const proto = headerStore.get("x-forwarded-proto") ?? "http";
  return host ? `${proto}://${host}` : "http://localhost:3000";
}

export async function login(_state: AuthFormState, formData: FormData): Promise<AuthFormState> {
  if (!isSupabaseConfigured()) return unavailable();

  const parsed = parseCredentials(formData.get("email"), formData.get("password"), "login");
  if (!parsed.ok) return { error: parsed.error, message: null };

  const supabase = await createClient();
  const { error } = await supabase.auth.signInWithPassword({
    email: parsed.email,
    password: parsed.password,
  });
  if (error) return { error: mapAuthError(error.code, error.message, "login"), message: null };

  redirect(safeNextPath(formData.get("next")));
}

export async function signup(_state: AuthFormState, formData: FormData): Promise<AuthFormState> {
  if (!isSupabaseConfigured()) return unavailable();

  const parsed = parseCredentials(formData.get("email"), formData.get("password"), "signup");
  if (!parsed.ok) return { error: parsed.error, message: null };

  const supabase = await createClient();
  const origin = await appOrigin();
  const { data, error } = await supabase.auth.signUp({
    email: parsed.email,
    password: parsed.password,
    options: { emailRedirectTo: `${origin}/auth/callback` },
  });
  if (error) return { error: mapAuthError(error.code, error.message, "signup"), message: null };
  if (data.user && (data.user.identities?.length ?? 0) === 0) {
    return { error: "An account with this email already exists. Log in instead.", message: null };
  }
  if (!data.session) {
    return {
      error: null,
      message: "Account created. Check your email to confirm it, then log in.",
    };
  }

  redirect("/lists");
}

export async function signOut() {
  if (isSupabaseConfigured()) {
    const supabase = await createClient();
    await supabase.auth.signOut();
  }
  redirect("/login");
}
