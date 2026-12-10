import type { Metadata } from "next";
import { AuthForm } from "@/features/auth/auth-form";

export const metadata: Metadata = { title: "Sign up · To-Do List" };

export default function SignupPage() {
  return (
    <>
      <h1>Create your account</h1>
      <p className="auth-intro">Keep your lists in one place, on any device.</p>
      <AuthForm mode="signup" />
    </>
  );
}
