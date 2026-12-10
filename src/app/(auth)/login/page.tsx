import type { Metadata } from "next";
import { AuthForm } from "@/features/auth/auth-form";

export const metadata: Metadata = { title: "Log in · To-Do List" };

export default async function LoginPage({ searchParams }: PageProps<"/login">) {
  const { error } = await searchParams;
  return (
    <>
      <h1>Welcome back</h1>
      <p className="auth-intro">Log in to see your lists.</p>
      {error === "confirmation" && (
        <p className="form-alert" role="alert">
          That confirmation link is invalid or has expired. Log in, or sign up again to get a new link.
        </p>
      )}
      <AuthForm mode="login" />
    </>
  );
}
