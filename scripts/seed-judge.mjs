// Creates (or reuses) the judge account and gives it a list with open and done tasks.
// Safe to re-run: it signs in if the account exists and only adds the demo list once.
//
// Reads from the environment or .env.local / .env (never commit these values):
//   NEXT_PUBLIC_SUPABASE_URL, NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY, JUDGE_EMAIL, JUDGE_PASSWORD
// Run: npm run seed:judge

import { createClient } from "@supabase/supabase-js";

const { NEXT_PUBLIC_SUPABASE_URL: url, NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY: key, JUDGE_EMAIL: email, JUDGE_PASSWORD: password } =
  process.env;

if (!url || !key || !email || !password) {
  console.error("Set NEXT_PUBLIC_SUPABASE_URL, NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY, JUDGE_EMAIL and JUDGE_PASSWORD.");
  process.exit(1);
}

const DEMO_LIST = "Weekend errands";
const DEMO_TASKS = [
  { text: "Buy groceries for the week", is_done: true },
  { text: "Return library books", is_done: true },
  { text: "Book a dentist appointment", is_done: false },
  { text: "Water the plants", is_done: false },
  { text: "Call grandma", is_done: false },
];

const supabase = createClient(url, key, { auth: { persistSession: false, autoRefreshToken: false } });

let { data: auth, error } = await supabase.auth.signInWithPassword({ email, password });
if (error?.code === "invalid_credentials") {
  ({ data: auth, error } = await supabase.auth.signUp({ email, password }));
  if (!error && !auth.session) {
    console.error("Signup needs email confirmation. Confirm the judge email, then re-run this script.");
    process.exit(1);
  }
  if (!error) console.log(`Created account ${email}.`);
}
if (error) {
  console.error(`Could not sign in or create ${email}: ${error.code ?? error.message}`);
  process.exit(1);
}
const userId = auth.user.id;

const { data: existing } = await supabase.from("lists").select("id").eq("name", DEMO_LIST).throwOnError();
if (existing.length > 0) {
  console.log(`"${DEMO_LIST}" already exists for ${email}; nothing to add.`);
  process.exit(0);
}

const { data: list } = await supabase
  .from("lists")
  .insert({ name: DEMO_LIST, user_id: userId })
  .select("id")
  .single()
  .throwOnError();

for (const task of DEMO_TASKS) {
  const { data: item } = await supabase
    .from("items")
    .insert({ list_id: list.id, text: task.text })
    .select("id")
    .single()
    .throwOnError();
  if (task.is_done) await supabase.from("items").update({ is_done: true }).eq("id", item.id).throwOnError();
}

const open = DEMO_TASKS.filter((t) => !t.is_done).length;
console.log(`Added "${DEMO_LIST}" with ${open} open and ${DEMO_TASKS.length - open} done tasks for ${email}.`);
