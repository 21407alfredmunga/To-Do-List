import Link from "next/link";
import { redirect } from "next/navigation";
import { signOut } from "@/features/auth/actions";
import { getCurrentUser } from "@/features/auth/current-user";
import { SetupRequired } from "@/components/ui/setup-required";
import { isSupabaseConfigured } from "@/lib/supabase/env";

export const dynamic = "force-dynamic";

export default async function WorkspaceLayout({ children }: { children: React.ReactNode }) {
  if (!isSupabaseConfigured()) {
    return (
      <main className="welcome">
        <div className="wordmark">
          <span className="brand-icon" aria-hidden="true">
            ✓
          </span>
          To-Do List
        </div>
        <SetupRequired />
      </main>
    );
  }

  const user = await getCurrentUser();
  if (!user) redirect("/login");

  return (
    <div className="shell">
      <header className="topbar">
        <Link href="/lists" className="wordmark wordmark-link">
          <span className="brand-icon" aria-hidden="true">
            ✓
          </span>
          To-Do List
        </Link>
        <div className="account">
          <p className="account-email">{user.email}</p>
          <form action={signOut}>
            <button className="button button-ghost" type="submit">
              Log out
            </button>
          </form>
        </div>
      </header>
      <main>{children}</main>
    </div>
  );
}
