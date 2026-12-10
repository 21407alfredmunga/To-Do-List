"use client";

import { useActionState } from "react";
import Link from "next/link";
import { login, signup } from "./actions";
import { initialAuthState } from "./validation";

export function AuthForm({
  mode,
  nextPath = "/lists",
  initialError = null,
}: {
  mode: "login" | "signup";
  nextPath?: string;
  initialError?: string | null;
}) {
  const action = mode === "login" ? login : signup;
  const [state, formAction, pending] = useActionState(action, initialAuthState);
  const error = state.error ?? (state.message ? null : initialError);

  return (
    <form className="stack" action={formAction} aria-busy={pending}>
      {mode === "login" ? <input type="hidden" name="next" value={nextPath} /> : null}
      <label className="field" htmlFor="email">
        <span>Email</span>
        <input id="email" name="email" type="email" autoComplete="email" inputMode="email" />
      </label>
      <label className="field" htmlFor="password">
        <span>Password</span>
        <input
          id="password"
          name="password"
          type="password"
          autoComplete={mode === "login" ? "current-password" : "new-password"}
        />
      </label>
      {error ? (
        <p className="form-error" role="alert">
          {error}
        </p>
      ) : null}
      {state.message ? (
        <p className="form-note" role="status">
          {state.message}
        </p>
      ) : null}
      <button className="button button-primary" type="submit" disabled={pending}>
        {pending ? "Please wait…" : mode === "login" ? "Log in" : "Create account"}
      </button>
      {mode === "login" ? (
        <p className="form-switch">
          New here? <Link href="/signup">Create an account</Link>
        </p>
      ) : (
        <p className="form-switch">
          Already have an account? <Link href="/login">Log in</Link>
        </p>
      )}
    </form>
  );
}
