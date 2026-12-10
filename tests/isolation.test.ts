import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { createClient, type SupabaseClient } from "@supabase/supabase-js";
import { loadLocalEnv, supabaseConfigured } from "./load-env.ts";

loadLocalEnv();

const password = "isolation-pass-1";

async function account(email: string) {
  const supabase = createClient(process.env.NEXT_PUBLIC_SUPABASE_URL!, process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY!, {
    auth: { persistSession: false, autoRefreshToken: false },
  });
  const { data, error } = await supabase.auth.signUp({ email, password });
  if (error) throw new Error(`Could not create ${email}: ${error.code ?? error.message}`);
  if (!data.session) {
    throw new Error("Signup did not return a session. Disable email confirmation on the test project.");
  }
  return { supabase, userId: data.session.user.id };
}

async function unchanged(alice: SupabaseClient, listId: string, itemId: string, listName: string, itemText: string) {
  const { data: list, error: listError } = await alice.from("lists").select("id, name, user_id").eq("id", listId).single();
  assert.equal(listError, null);
  assert.equal(list?.name, listName);
  const { data: item, error: itemError } = await alice.from("items").select("id, text, list_id, is_done").eq("id", itemId).single();
  assert.equal(itemError, null);
  assert.equal(item?.text, itemText);
  assert.equal(item?.list_id, listId);
  assert.equal(item?.is_done, false);
}

describe("two-account isolation", { skip: supabaseConfigured() ? false : "Supabase env is not configured" }, () => {
  it("blocks another account and an anonymous client from reading or changing private rows", async () => {
    const stamp = `${Date.now()}-${Math.random().toString(16).slice(2)}`;
    const alice = await account(`m4-alice-${stamp}@example.com`);
    const bob = await account(`m4-bob-${stamp}@example.com`);
    const anon = createClient(process.env.NEXT_PUBLIC_SUPABASE_URL!, process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY!, {
      auth: { persistSession: false, autoRefreshToken: false },
    });

    const { data: created, error: createError } = await alice.supabase
      .from("lists")
      .insert({ name: "Alice private", user_id: alice.userId })
      .select("id")
      .single();
    assert.equal(createError, null);
    const listId = created!.id;

    const { data: item, error: itemError } = await alice.supabase
      .from("items")
      .insert({ list_id: listId, text: "Secret task" })
      .select("id")
      .single();
    assert.equal(itemError, null);
    const itemId = item!.id;

    const { data: bobLists } = await bob.supabase.from("lists").select("id, name");
    assert.equal(bobLists?.some((row) => row.id === listId), false);

    const { data: bobById } = await bob.supabase.from("lists").select("id").eq("id", listId);
    assert.deepEqual(bobById, []);

    const bobUpdate = await bob.supabase.from("lists").update({ name: "Taken" }).eq("id", listId).select("id");
    assert.equal(bobUpdate.data?.length ?? 0, 0);

    const bobDelete = await bob.supabase.from("lists").delete().eq("id", listId).select("id");
    assert.equal(bobDelete.data?.length ?? 0, 0);

    const stealList = await bob.supabase.from("lists").insert({ name: "Stolen", user_id: alice.userId }).select("id");
    assert.ok(stealList.error || (stealList.data?.length ?? 0) === 0);

    const stealItem = await bob.supabase.from("items").insert({ list_id: listId, text: "Intrusion" }).select("id");
    assert.ok(stealItem.error || (stealItem.data?.length ?? 0) === 0);

    const editItem = await bob.supabase.from("items").update({ text: "Changed" }).eq("id", itemId).select("id");
    assert.equal(editItem.data?.length ?? 0, 0);

    const { data: bobList } = await bob.supabase.from("lists").insert({ name: "Bob list", user_id: bob.userId }).select("id").single();
    const moved = await alice.supabase.from("items").update({ list_id: bobList!.id }).eq("id", itemId).select("id");
    assert.ok(moved.error || (moved.data?.length ?? 0) === 0);

    const ownerChange = await alice.supabase.from("lists").update({ user_id: bob.userId }).eq("id", listId).select("id");
    assert.ok(ownerChange.error || (ownerChange.data?.length ?? 0) === 0);

    const anonLists = await anon.from("lists").select("id, name");
    assert.equal(anonLists.data?.some((row) => row.id === listId) ?? false, false);
    const anonItems = await anon.from("items").select("id").eq("id", itemId);
    assert.equal(anonItems.data?.some((row) => row.id === itemId) ?? false, false);
    const anonInsert = await anon.from("lists").insert({ name: "Anon", user_id: alice.userId }).select("id");
    assert.ok(anonInsert.error || (anonInsert.data?.length ?? 0) === 0);

    await unchanged(alice.supabase, listId, itemId, "Alice private", "Secret task");

    await alice.supabase.from("lists").delete().eq("id", listId);
    await bob.supabase.from("lists").delete().eq("id", bobList!.id);
  });
});
