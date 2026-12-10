import { createServerClient } from "@supabase/ssr";
import { NextResponse, type NextRequest } from "next/server";
import type { Database } from "./database.types";
import { isSupabaseConfigured, supabaseEnv } from "./env";

type PendingCookie = {
  name: string;
  value: string;
  options?: Parameters<NextResponse["cookies"]["set"]>[2];
};

function applyCookies(response: NextResponse, pending: PendingCookie[]) {
  pending.forEach(({ name, value, options }) => {
    response.cookies.set(name, value, options);
  });
  return response;
}

export async function updateSession(request: NextRequest) {
  if (!isSupabaseConfigured()) {
    return NextResponse.next({ request });
  }

  const { url, key } = supabaseEnv();
  let response = NextResponse.next({ request });
  const pending: PendingCookie[] = [];

  const supabase = createServerClient<Database>(url, key, {
    cookies: {
      getAll() {
        return request.cookies.getAll();
      },
      setAll(cookiesToSet) {
        cookiesToSet.forEach(({ name, value }) => {
          request.cookies.set(name, value);
        });
        pending.splice(0, pending.length, ...cookiesToSet);
        response = NextResponse.next({ request });
        applyCookies(response, pending);
      },
    },
  });

  const { data } = await supabase.auth.getUser();
  const user = data.user;
  const { pathname } = request.nextUrl;
  const isAuthPage = pathname === "/login" || pathname === "/signup";

  if (!user && pathname.startsWith("/lists")) {
    const redirectUrl = request.nextUrl.clone();
    redirectUrl.pathname = "/login";
    redirectUrl.search = "";
    const next = `${pathname}${request.nextUrl.search}`;
    redirectUrl.searchParams.set("next", next);
    return applyCookies(NextResponse.redirect(redirectUrl), pending);
  }

  if (user && (pathname === "/" || isAuthPage)) {
    const redirectUrl = request.nextUrl.clone();
    redirectUrl.pathname = "/lists";
    redirectUrl.search = "";
    return applyCookies(NextResponse.redirect(redirectUrl), pending);
  }

  return response;
}
