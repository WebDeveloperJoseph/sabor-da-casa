import { NextRequest, NextResponse } from "next/server";
import { createServerClient } from "@supabase/ssr";

import {
  ADMIN_SESSION_COOKIE,
  FINANCE_SESSION_COOKIE,
  verificarSessaoAdmin,
  verificarSessaoFinanceiro,
} from "@/lib/auth";
import { getSupabaseEnv } from "@/lib/supabaseServer";

const PERSISTENT_COOKIE_MAX_AGE = 60 * 60 * 24 * 90; // 90 dias

async function refreshCustomerSession(request: NextRequest) {
  const hasSupabaseCookie = request.cookies
    .getAll()
    .some(
      (cookie) =>
        cookie.name.startsWith("sb-") && cookie.name.includes("auth-token"),
    );

  // Visitante sem sessão Google: sem overhead algum
  if (!hasSupabaseCookie) {
    return NextResponse.next();
  }

  const { url, key, valid } = getSupabaseEnv();
  if (!valid || !url || !key) {
    return NextResponse.next();
  }

  let response = NextResponse.next({ request });

  const supabase = createServerClient(url, key, {
    cookies: {
      getAll() {
        return request.cookies.getAll();
      },
      setAll(cookiesToSet) {
        cookiesToSet.forEach(({ name, value }) => {
          request.cookies.set(name, value);
        });
        response = NextResponse.next({ request });
        cookiesToSet.forEach(({ name, value, options }) => {
          const isRemoving = value === "" || options?.maxAge === 0;
          response.cookies.set(name, value, {
            ...options,
            path: "/",
            sameSite: "lax",
            secure: process.env.NODE_ENV === "production",
            ...(isRemoving
              ? { maxAge: 0 }
              : { maxAge: options?.maxAge ?? PERSISTENT_COOKIE_MAX_AGE }),
          });
        });
      },
    },
  });

  try {
    await supabase.auth.getUser();
  } catch {
    // Segue normalmente se houver falha temporária de rede com Supabase
  }

  return response;
}

export async function proxy(request: NextRequest) {
  if (request.nextUrl.pathname.startsWith("/admin")) {
    if (
      !verificarSessaoAdmin(request.cookies.get(ADMIN_SESSION_COOKIE)?.value)
    ) {
      const redirectUrl = new URL("/login", request.url);
      redirectUrl.searchParams.set(
        "redirectTo",
        request.nextUrl.pathname + request.nextUrl.search,
      );
      return NextResponse.redirect(redirectUrl);
    }

    if (
      request.nextUrl.pathname.startsWith("/admin/financeiro") &&
      request.nextUrl.pathname !== "/admin/financeiro/login" &&
      !verificarSessaoFinanceiro(
        request.cookies.get(FINANCE_SESSION_COOKIE)?.value,
      )
    ) {
      return NextResponse.redirect(
        new URL("/admin/financeiro/login", request.url),
      );
    }

    return NextResponse.next();
  }

  return refreshCustomerSession(request);
}

export const config = {
  matcher: ["/", "/meus-pedidos", "/admin/:path*"],
};
