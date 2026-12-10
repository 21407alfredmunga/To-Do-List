import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { DeleteListButton } from "@/features/lists/delete-list-button";
import { getList } from "@/features/lists/queries";
import { RenameListForm } from "@/features/lists/rename-list-form";
import { openCountLabel, parseListId } from "@/features/lists/validation";
import { isSupabaseConfigured } from "@/lib/supabase/env";

export const metadata: Metadata = { title: "List" };

export default async function ListDetailPage({ params }: { params: Promise<{ listId: string }> }) {
  if (!isSupabaseConfigured()) return null;
  const { listId } = await params;
  const parsed = parseListId(listId);
  if (!parsed.ok) notFound();

  const result = await getList(parsed.id);
  if (result.error) {
    return (
      <p className="form-error" role="alert">
        {result.error}
      </p>
    );
  }
  if (!result.list) notFound();

  return (
    <>
      <p className="back-link">
        <Link href="/lists">Back to your lists</Link>
      </p>
      <h1>{result.list.name}</h1>
      <p className="lede">{openCountLabel(result.list.openCount)}</p>
      <RenameListForm listId={result.list.id} name={result.list.name} />
      <DeleteListButton listId={result.list.id} listName={result.list.name} />
    </>
  );
}
