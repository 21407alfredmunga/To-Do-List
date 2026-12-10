"use client";

import Link from "next/link";
import { useActionState } from "react";
import { login, signup, type AuthFormState } from "./actions";
import { MIN_PASSWORD_LENGTH } from "./validation";

const COPY = {
  login: {
    action: login,
    submit: "Log in",
    pending: "Logging in…",
    passwordAutocomplete: "current-password",
    switchText: "New here?",
    switchLink: "Create an account",
    switchHref: "/signup",
  },
  signup: {
    action: signup,
    submit: "Create account",
    pending: "Creating account…",
    passwordAutocomplete: "new-password",
    switchText: "Already have an account?",
    switchLink: "Log in",
    switchHref: "/login",
  },
} as const;

export function AuthForm({ mode }: { mode: "login" | "signup" }) {
  const copy = COPY[mode];
  const [state, formAction, pending] = useActionState<AuthFormState, FormData>(copy.action, {});
  const emailError = state.fieldErrors?.email;
  const passwordError = state.fieldErrors?.password;

  return (
    <>
      {state.error && (
        <p className="form-alert" role="alert">
          {state.error}
        </p>
      )}
      {state.message && (
        <p className="form-success" role="status">
          {state.message}
        </p>
      )}

      <form action={formAction} className="auth-form" noValidate>
        <div className="field">
          <label htmlFor="email">Email</label>
          <input
            id="email"
            name="email"
            type="email"
            autoComplete="email"
            inputMode="email"
            defaultValue={state.email}
            key={`email-${state.email ?? ""}`}
            aria-invalid={emailError ? true : undefined}
            aria-describedby={emailError ? "email-error" : undefined}
            required
          />
          {emailError && (
            <p id="email-error" className="field-error" role="alert">
              {emailError}
            </p>
          )}
        </div>

        <div className="field">
          <label htmlFor="password">Password</label>
          <input
            id="password"
            name="password"
            type="password"
            autoComplete={copy.passwordAutocomplete}
            minLength={mode === "signup" ? MIN_PASSWORD_LENGTH : undefined}
            aria-invalid={passwordError ? true : undefined}
            aria-describedby={
              [passwordError && "password-error", mode === "signup" && "password-hint"].filter(Boolean).join(" ") ||
              undefined
            }
            required
          />
          {mode === "signup" && (
            <p id="password-hint" className="field-hint">
              At least {MIN_PASSWORD_LENGTH} characters.
            </p>
          )}
          {passwordError && (
            <p id="password-error" className="field-error" role="alert">
              {passwordError}
            </p>
          )}
        </div>

        <button type="submit" className="button-primary" disabled={pending}>
          {pending ? copy.pending : copy.submit}
        </button>
      </form>

      <p className="auth-switch">
        {copy.switchText} <Link href={copy.switchHref}>{copy.switchLink}</Link>
      </p>
    </>
  );
}
