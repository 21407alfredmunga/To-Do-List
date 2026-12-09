"use server";

import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { readAuthFields, validateAuthFields, type FieldErrors } from "./validation";

export type AuthFormState = {
  email?: string;
  fieldErrors?: FieldErrors;
  error?: string;
  message?: string;
};

const GENERIC_ERROR = "Something went wrong. Please try again in a moment.";

export async function login(_prev: AuthFormState, formData: FormData): Promise<AuthFormState> {
  const fields = readAuthFields(formData);
  const fieldErrors = validateAuthFields(fields, "login");
  if (Object.keys(fieldErrors).length) return { email: fields.email, fieldErrors };

  const supabase = await createClient();
  const { error } = await supabase.auth.signInWithPassword(fields);

  if (error) {
    if (error.code === "invalid_credentials") {
      return { email: fields.email, error: "That email and password don’t match an account. Check them and try again." };
    }
    if (error.code === "email_not_confirmed") {
      return { email: fields.email, error: "Confirm your email address first. Check your inbox for the link we sent." };
    }
    console.error("Login failed:", error.code ?? error.status);
    return { email: fields.email, error: GENERIC_ERROR };
  }

  redirect("/lists");
}

export async function signup(_prev: AuthFormState, formData: FormData): Promise<AuthFormState> {
  const fields = readAuthFields(formData);
  const fieldErrors = validateAuthFields(fields, "signup");
  if (Object.keys(fieldErrors).length) return { email: fields.email, fieldErrors };

  const origin = (await headers()).get("origin");
  const supabase = await createClient();
  const { data, error } = await supabase.auth.signUp({
    ...fields,
    options: origin ? { emailRedirectTo: `${origin}/auth/confirm` } : undefined,
  });

  const duplicate =
    error?.code === "user_already_exists" ||
    error?.code === "email_exists" ||
    // With email confirmation on, Supabase hides duplicates by returning a user with no identities.
    (!error && data.user && data.user.identities?.length === 0);

  if (duplicate) {
    return { email: fields.email, error: "An account with this email already exists. Log in instead." };
  }
  if (error) {
    if (error.code === "weak_password") {
      return { email: fields.email, fieldErrors: { password: "Choose a stronger password." } };
    }
    if (error.code === "over_email_send_rate_limit" || error.status === 429) {
      return { email: fields.email, error: "Too many attempts. Please wait a minute and try again." };
    }
    console.error("Signup failed:", error.code ?? error.status);
    return { email: fields.email, error: GENERIC_ERROR };
  }

  if (data.session) redirect("/lists");

  return {
    email: fields.email,
    message: `Almost there. We sent a confirmation link to ${fields.email}. Open it to finish creating your account.`,
  };
}

export async function logout() {
  const supabase = await createClient();
  await supabase.auth.signOut();
  redirect("/login");
}
