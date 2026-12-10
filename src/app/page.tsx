import { redirect } from "next/navigation";
import { getUserId } from "@/lib/supabase/server";

export default async function HomePage() {
  redirect((await getUserId()) ? "/lists" : "/login");
}
