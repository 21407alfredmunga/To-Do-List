import { redirect } from "next/navigation";
import { createClient, getUserId } from "@/lib/supabase/server";

export type ListSummary = {
  id: string;
  name: string;
  openCount: number;
};

function countOpen(items: unknown): number {
  if (!Array.isArray(items)) return 0;
  return items.filter((item) => {
    return typeof item === "object" && item !== null && "is_done" in item && item.is_done === false;
  }).length;
}

function loadError(error: { code?: string; message: string }): string {
  console.error("list query failed", error.code ?? "unknown");
  if (error.code === "42P01" || error.code === "PGRST205") {
    return "Lists are not available yet. Apply the database migration and reload.";
  }
  return "Could not load your lists. Try again.";
}

async function requireUserId() {
  if (!(await getUserId())) redirect("/login");
}

export async function getLists(): Promise<{ lists: ListSummary[]; error: null } | { lists: null; error: string }> {
  await requireUserId();
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("lists")
    .select("id, name, items(is_done)")
    .order("updated_at", { ascending: false });

  if (error) return { lists: null, error: loadError(error) };

  return {
    lists: (data ?? []).map((row) => ({
      id: row.id,
      name: row.name,
      openCount: countOpen(row.items),
    })),
    error: null,
  };
}

export async function getList(
  listId: string,
): Promise<{ list: ListSummary | null; error: null } | { list: null; error: string }> {
  await requireUserId();
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("lists")
    .select("id, name, items(is_done)")
    .eq("id", listId)
    .maybeSingle();

  if (error) return { list: null, error: loadError(error) };
  if (!data) return { list: null, error: null };

  return {
    list: {
      id: data.id,
      name: data.name,
      openCount: countOpen(data.items),
    },
    error: null,
  };
}
