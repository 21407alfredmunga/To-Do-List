import Link from "next/link";

export default function AuthLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <main className="auth-page">
      <Link href="/login" className="wordmark">
        <span className="brand-icon" aria-hidden="true">✓</span>
        To-Do List
      </Link>
      <section className="auth-card">{children}</section>
    </main>
  );
}
