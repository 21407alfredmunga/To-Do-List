import Link from "next/link";

export const dynamic = "force-dynamic";

export default function AuthLayout({ children }: { children: React.ReactNode }) {
  return (
    <main className="welcome">
      <Link href="/" className="wordmark wordmark-link">
        <span className="brand-icon" aria-hidden="true">
          ✓
        </span>
        To-Do List
      </Link>
      {children}
    </main>
  );
}
