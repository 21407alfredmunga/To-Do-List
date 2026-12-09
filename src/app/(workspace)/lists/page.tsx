import type { Metadata } from "next";
import { createClient } from "@/lib/supabase/server";

export const metadata: Metadata = { title: "Your lists · To-Do List" };

export default async function ListsPage() {
  const supabase = await createClient();
  const { data } = await supabase.auth.getClaims();
  const email = typeof data?.claims?.email === "string" ? data.claims.email : null;

  return (
    <section className="panel" aria-labelledby="lists-title">
      <h1 id="lists-title">Your lists</h1>
      {email && <p className="muted">Signed in as {email}</p>}
      <p className="empty-state">You don’t have any lists yet. List management arrives in the next milestone.</p>
    </section>
  );
}
