const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export type AuthFormState = {
  error: string | null;
  message: string | null;
};

export const initialAuthState: AuthFormState = {
  error: null,
  message: null,
};

export type Credentials =
  | { ok: true; email: string; password: string }
  | { ok: false; error: string };

export function parseCredentials(email: unknown, password: unknown, mode: "login" | "signup"): Credentials {
  if (typeof email !== "string" || email.trim() === "") {
    return { ok: false, error: "Enter your email." };
  }
  if (typeof password !== "string" || password.length === 0) {
    return { ok: false, error: "Enter your password." };
  }

  const normalizedEmail = email.trim().toLowerCase();
  if (!EMAIL_PATTERN.test(normalizedEmail)) {
    return { ok: false, error: "Enter a valid email address." };
  }
  if (mode === "signup" && password.length < 6) {
    return { ok: false, error: "Use a password of at least 6 characters." };
  }

  return { ok: true, email: normalizedEmail, password };
}

export function safeNextPath(value: unknown): string {
  if (typeof value !== "string" || !value.startsWith("/lists")) return "/lists";
  if (value.startsWith("//") || value.includes("\\") || value.includes("://")) return "/lists";
  return value;
}

export function mapAuthError(code: string | undefined, message: string, mode: "login" | "signup"): string {
  const normalized = message.toLowerCase();
  if (code === "invalid_credentials" || normalized.includes("invalid login credentials")) {
    return "Email or password is incorrect.";
  }
  if (code === "email_not_confirmed" || normalized.includes("email not confirmed")) {
    return "Confirm your email before logging in.";
  }
  if (
    code === "user_already_exists" ||
    normalized.includes("already registered") ||
    normalized.includes("already been registered")
  ) {
    return "An account with this email already exists. Log in instead.";
  }
  if (code === "weak_password" || normalized.includes("password should be at least")) {
    return "Use a password of at least 6 characters.";
  }
  if (code === "over_request_rate_limit" || code === "too_many_requests") {
    return "Too many attempts. Wait a moment and try again.";
  }
  if (mode === "login") return "Could not log in. Check your email and password.";
  return "Could not create the account. Try again.";
}
