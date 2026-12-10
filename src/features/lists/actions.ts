"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { requireUser } from "@/features/auth/current-user";
import { isSupabaseConfigured } from "@/lib/supabase/env";
import { createClient } from "@/lib/supabase/server";
import { parseListId, parseListName, type ListFormState } from "./validation";

function failure(state: ListFormState, error: string): ListFormState {
  return { error, message: null, revision: state.revision };
}

function success(state: ListFormState, message: string): ListFormState {
  return { error: null, message, revision: state.revision + 1 };
}

function mutationError(error: { code?: string; message: string }): string {
  console.error("list mutation failed", error.code ?? "unknown");
  if (error.code === "23514") return "Enter a list name of 1 to 100 characters.";
  if (error.code === "42501") return "That list is not available.";
  return "Could not save the list. Try again.";
}

export async function createList(state: ListFormState, formData: FormData): Promise<ListFormState> {
  if (!isSupabaseConfigured()) return failure(state, "Lists are not available until Supabase is configured.");
  const parsed = parseListName(formData.get("name"));
  if (!parsed.ok) return failure(state, parsed.error);

  const user = await requireUser();
  const supabase = await createClient();
  const { error } = await supabase.from("lists").insert({ name: parsed.name, user_id: user.id });
  if (error) return failure(state, mutationError(error));

  revalidatePath("/lists");
  return success(state, "List created.");
}

export async function renameList(state: ListFormState, formData: FormData): Promise<ListFormState> {
  if (!isSupabaseConfigured()) return failure(state, "Lists are not available until Supabase is configured.");
  const name = parseListName(formData.get("name"));
  if (!name.ok) return failure(state, name.error);
  const listId = parseListId(formData.get("listId"));
  if (!listId.ok) return failure(state, listId.error);

  await requireUser();
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("lists")
    .update({ name: name.name })
    .eq("id", listId.id)
    .select("id");

  if (error) return failure(state, mutationError(error));
  if (!data || data.length === 0) return failure(state, "That list is not available.");

  revalidatePath("/lists");
  revalidatePath(`/lists/${listId.id}`);
  return success(state, "Name saved.");
}

export async function deleteList(state: ListFormState, formData: FormData): Promise<ListFormState> {
  if (!isSupabaseConfigured()) return failure(state, "Lists are not available until Supabase is configured.");
  const listId = parseListId(formData.get("listId"));
  if (!listId.ok) return failure(state, listId.error);

  await requireUser();
  const supabase = await createClient();
  const { data, error } = await supabase.from("lists").delete().eq("id", listId.id).select("id");
  if (error) return failure(state, mutationError(error));
  if (!data || data.length === 0) return failure(state, "That list is not available.");

  revalidatePath("/lists");
  redirect("/lists");
}
