import Link from "next/link";
import { redirect } from "next/navigation";
import { logout } from "@/features/auth/actions";
import { getUserId } from "@/lib/supabase/server";

// Verified-session boundary for every workspace page. The proxy also redirects,
// but pages must not rely on it alone, and database policies enforce ownership.
export default async function WorkspaceLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  if (!(await getUserId())) redirect("/login");

  return (
    <div className="workspace">
      <header className="workspace-header">
        <Link href="/lists" className="wordmark">
          <span className="brand-icon" aria-hidden="true">✓</span>
          To-Do List
        </Link>
        <form action={logout}>
          <button type="submit" className="button-secondary">Log out</button>
        </form>
      </header>
      <main className="workspace-main">{children}</main>
    </div>
  );
}
