import { NextRequest, NextResponse } from "next/server";
import { createServerClient } from "@supabase/ssr";
import { getSupabaseEnv } from "@/lib/supabaseServer";

function getSafeRedirectPath(nextParam: string | null) {
  if (!nextParam) return "/meus-pedidos";
  if (!nextParam.startsWith("/") || nextParam.startsWith("//")) {
    return "/meus-pedidos";
  }
  return nextParam;
}

export async function GET(request: NextRequest) {
  const { searchParams, origin } = new URL(request.url);
  const code = searchParams.get("code");
  const oauthError =
    searchParams.get("error_description") || searchParams.get("error");
  const nextPath = getSafeRedirectPath(searchParams.get("next"));

  if (oauthError) {
    console.error("[Auth Callback] Erro retornado pelo OAuth:", oauthError);
    const errUrl = new URL(nextPath, origin);
    errUrl.searchParams.set("authError", "oauth_error");
    if (process.env.NODE_ENV === "development") {
      errUrl.searchParams.set("reason", oauthError);
    }
    return NextResponse.redirect(errUrl);
  }

  if (!code) {
    const errUrl = new URL(nextPath, origin);
    errUrl.searchParams.set("authError", "missing_code");
    return NextResponse.redirect(errUrl);
  }

  const { url, key, valid } = getSupabaseEnv();
  if (!valid || !url || !key) {
    const errUrl = new URL(nextPath, origin);
    errUrl.searchParams.set("authError", "supabase_not_configured");
    return NextResponse.redirect(errUrl);
  }

  const forwardedHost = request.headers.get("x-forwarded-host");
  const isLocalEnv = process.env.NODE_ENV === "development";
  const redirectTarget = isLocalEnv
    ? `${origin}${nextPath}`
    : forwardedHost
      ? `https://${forwardedHost}${nextPath}`
      : `${origin}${nextPath}`;

  const response = NextResponse.redirect(redirectTarget);

  const supabase = createServerClient(url, key, {
    cookies: {
      getAll() {
        return request.cookies.getAll();
      },
      setAll(cookiesToSet) {
        cookiesToSet.forEach(({ name, value, options }) => {
          const isRemoving = value === "" || options?.maxAge === 0;
          response.cookies.set(name, value, {
            ...options,
            path: "/",
            sameSite: "lax",
            secure: process.env.NODE_ENV === "production",
            ...(isRemoving
              ? { maxAge: 0 }
              : { maxAge: options?.maxAge ?? 60 * 60 * 24 * 90 }),
          });
        });
      },
    },
  });

  const { error } = await supabase.auth.exchangeCodeForSession(code);
  if (error) {
    console.error(
      "[Auth Callback] Erro ao trocar código OAuth:",
      error.message,
      "cookies recebidos:",
      request.cookies.getAll().map((c) => c.name),
    );
    const errUrl = new URL(nextPath, origin);
    errUrl.searchParams.set("authError", "exchange_failed");
    if (process.env.NODE_ENV === "development") {
      errUrl.searchParams.set("reason", error.message);
    }
    return NextResponse.redirect(errUrl);
  }

  return response;
}
