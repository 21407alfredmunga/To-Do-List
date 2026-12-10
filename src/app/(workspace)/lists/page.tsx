import type { Metadata } from "next";
import Link from "next/link";
import { CreateListForm } from "@/features/lists/create-list-form";
import { getLists } from "@/features/lists/queries";
import { openCountLabel } from "@/features/lists/validation";
import { createClient } from "@/lib/supabase/server";

export const metadata: Metadata = { title: "Your lists · To-Do List" };

export default async function ListsPage() {
  const supabase = await createClient();
  const { data } = await supabase.auth.getClaims();
  const email = typeof data?.claims?.email === "string" ? data.claims.email : null;
  const result = await getLists();
  const lists = result.lists;

  return (
    <>
      <section className="panel" aria-labelledby="lists-title">
        <h1 id="lists-title">Your lists</h1>
        {email ? <p className="muted">Signed in as {email}</p> : null}
        <CreateListForm />
      </section>
      {result.error || !lists ? (
        <p className="form-alert list-gap" role="alert">
          {result.error ?? "Could not load your lists. Try again."}
        </p>
      ) : lists.length === 0 ? (
        <p className="empty-state">You do not have any lists yet. Create one to get started.</p>
      ) : (
        <ul className="list-index">
          {lists.map((list) => (
            <li key={list.id}>
              <Link href={`/lists/${list.id}`}>
                <span className="list-name">{list.name}</span>
                <span className="list-count">{openCountLabel(list.openCount)}</span>
              </Link>
            </li>
          ))}
        </ul>
      )}
    </>
  );
}
