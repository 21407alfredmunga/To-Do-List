"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { parseListId } from "@/features/lists/validation";
import { createClient, getUserId } from "@/lib/supabase/server";
import { parseDone, parseItemId, parseItemText, type ItemFormState } from "./validation";

function failure(state: ItemFormState, error: string): ItemFormState {
  return { error, message: null, revision: state.revision };
}

function success(state: ItemFormState, message: string): ItemFormState {
  return { error: null, message, revision: state.revision + 1 };
}

function mutationError(error: { code?: string; message: string }): string {
  console.error("item mutation failed", error.code ?? "unknown");
  if (error.code === "23514") return "Enter a task of 1 to 500 characters.";
  if (error.code === "42501") return "That task is not available.";
  return "Could not save the task. Try again.";
}

async function signedInUserId(): Promise<string> {
  const userId = await getUserId();
  if (!userId) redirect("/login");
  return userId;
}

function revalidateList(listId: string) {
  revalidatePath("/lists");
  revalidatePath(`/lists/${listId}`);
}

async function ownedItem(listId: string, itemId: string) {
  const supabase = await createClient();
  const { data, error } = await supabase.from("items").select("id, list_id").eq("id", itemId).maybeSingle();
  if (error) return { supabase, error: mutationError(error) };
  if (!data || data.list_id !== listId) return { supabase, error: "That task is not available." };
  return { supabase, error: null };
}

export async function addItem(state: ItemFormState, formData: FormData): Promise<ItemFormState> {
  const text = parseItemText(formData.get("text"));
  if (!text.ok) return failure(state, text.error);
  const listId = parseListId(formData.get("listId"));
  if (!listId.ok) return failure(state, "That list is not available.");

  await signedInUserId();
  const supabase = await createClient();
  const { data, error } = await supabase.from("items").insert({ list_id: listId.id, text: text.text }).select("id");
  if (error) return failure(state, mutationError(error));
  if (!data || data.length === 0) return failure(state, "That list is not available.");

  revalidateList(listId.id);
  return success(state, "Task added.");
}

export async function editItem(state: ItemFormState, formData: FormData): Promise<ItemFormState> {
  const text = parseItemText(formData.get("text"));
  if (!text.ok) return failure(state, text.error);
  const listId = parseListId(formData.get("listId"));
  if (!listId.ok) return failure(state, "That list is not available.");
  const itemId = parseItemId(formData.get("itemId"));
  if (!itemId.ok) return failure(state, itemId.error);

  await signedInUserId();
  const owned = await ownedItem(listId.id, itemId.id);
  if (owned.error) return failure(state, owned.error);

  const { data, error } = await owned.supabase.from("items").update({ text: text.text }).eq("id", itemId.id).select("id");
  if (error) return failure(state, mutationError(error));
  if (!data || data.length === 0) return failure(state, "That task is not available.");

  revalidateList(listId.id);
  return success(state, "Task saved.");
}

export async function toggleItem(state: ItemFormState, formData: FormData): Promise<ItemFormState> {
  const done = parseDone(formData.get("isDone"));
  if (!done.ok) return failure(state, done.error);
  const listId = parseListId(formData.get("listId"));
  if (!listId.ok) return failure(state, "That list is not available.");
  const itemId = parseItemId(formData.get("itemId"));
  if (!itemId.ok) return failure(state, itemId.error);

  await signedInUserId();
  const owned = await ownedItem(listId.id, itemId.id);
  if (owned.error) return failure(state, owned.error);

  const { data, error } = await owned.supabase
    .from("items")
    .update({ is_done: done.isDone })
    .eq("id", itemId.id)
    .select("id");
  if (error) return failure(state, mutationError(error));
  if (!data || data.length === 0) return failure(state, "That task is not available.");

  revalidateList(listId.id);
  return success(state, done.isDone ? "Marked done." : "Marked open.");
}

export async function deleteItem(state: ItemFormState, formData: FormData): Promise<ItemFormState> {
  const listId = parseListId(formData.get("listId"));
  if (!listId.ok) return failure(state, "That list is not available.");
  const itemId = parseItemId(formData.get("itemId"));
  if (!itemId.ok) return failure(state, itemId.error);

  await signedInUserId();
  const supabase = await createClient();
  const { data, error } = await supabase.from("items").delete().eq("id", itemId.id).eq("list_id", listId.id).select("id");
  if (error) return failure(state, mutationError(error));
  if (!data || data.length === 0) return failure(state, "That task is not available.");

  revalidateList(listId.id);
  return success(state, "Task deleted.");
}
