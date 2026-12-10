import type { Metadata } from "next";
import Link from "next/link";
import { CreateListForm } from "@/features/lists/create-list-form";
import { getLists } from "@/features/lists/queries";
import { openCountLabel } from "@/features/lists/validation";
import { isSupabaseConfigured } from "@/lib/supabase/env";

export const metadata: Metadata = { title: "Your lists" };

export default async function ListsPage() {
  if (!isSupabaseConfigured()) return null;
  const result = await getLists();
  const lists = result.lists;

  return (
    <>
      <h1>Your lists</h1>
      <p className="lede">Only the lists on this account are shown here.</p>
      <CreateListForm />
      {result.error || !lists ? (
        <p className="form-error section-gap" role="alert">
          {result.error ?? "Could not load your lists. Try again."}
        </p>
      ) : lists.length === 0 ? (
        <p className="empty-state">You do not have any lists yet. Create one to get started.</p>
      ) : (
        <ul className="list-index section-gap">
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
