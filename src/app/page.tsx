import { redirect } from "next/navigation";
import { getCurrentUser } from "@/features/auth/current-user";
import { SetupRequired } from "@/components/ui/setup-required";
import { isSupabaseConfigured } from "@/lib/supabase/env";

export const dynamic = "force-dynamic";

export default async function HomePage() {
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
  redirect(user ? "/lists" : "/login");
}
