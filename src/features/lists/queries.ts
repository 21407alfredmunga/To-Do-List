import { redirect } from "next/navigation";
import type { Task } from "@/features/items/validation";
import { createClient, getUserId } from "@/lib/supabase/server";

export type ListSummary = {
  id: string;
  name: string;
  openCount: number;
};

export type ListDetail = ListSummary & {
  items: Task[];
};

function countOpen(items: unknown): number {
  if (!Array.isArray(items)) return 0;
  return items.filter((item) => {
    return typeof item === "object" && item !== null && "is_done" in item && item.is_done === false;
  }).length;
}

function readTasks(value: unknown): Task[] {
  if (!Array.isArray(value)) return [];
  const tasks: (Task & { createdAt: string })[] = [];
  for (const item of value) {
    if (
      typeof item !== "object" ||
      item === null ||
      !("id" in item) ||
      !("text" in item) ||
      !("is_done" in item) ||
      typeof item.id !== "string" ||
      typeof item.text !== "string" ||
      typeof item.is_done !== "boolean"
    ) {
      continue;
    }
    const createdAt = "created_at" in item && typeof item.created_at === "string" ? item.created_at : "";
    tasks.push({ id: item.id, text: item.text, isDone: item.is_done, createdAt });
  }
  tasks.sort((a, b) => a.createdAt.localeCompare(b.createdAt));
  return tasks.map(({ id, text, isDone }) => ({ id, text, isDone }));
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
): Promise<{ list: ListDetail | null; error: null } | { list: null; error: string }> {
  await requireUserId();
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("lists")
    .select("id, name, items(id, text, is_done, created_at)")
    .eq("id", listId)
    .maybeSingle();

  if (error) return { list: null, error: loadError(error) };
  if (!data) return { list: null, error: null };

  const items = readTasks(data.items);
  return {
    list: {
      id: data.id,
      name: data.name,
      openCount: items.filter((item) => !item.isDone).length,
      items,
    },
    error: null,
  };
}
