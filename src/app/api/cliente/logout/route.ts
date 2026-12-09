import { NextRequest, NextResponse } from "next/server";
import { createServerClient } from "@supabase/ssr";
import { getSupabaseEnv } from "@/lib/supabaseServer";

export async function POST(request: NextRequest) {
  const response = NextResponse.json({ ok: true });

  try {
    const { url, key, valid } = getSupabaseEnv();
    if (valid && url && key) {
      const supabase = createServerClient(url, key, {
        cookies: {
          getAll() {
            return request.cookies.getAll();
          },
          setAll(cookiesToSet) {
            cookiesToSet.forEach(({ name, value, options }) => {
              response.cookies.set(name, value, {
                ...options,
                path: "/",
                sameSite: "lax",
                secure: process.env.NODE_ENV === "production",
              });
            });
          },
        },
      });
      await supabase.auth.signOut();
    }

    // Garante limpeza de qualquer cookie sb-* de autenticação restante
    for (const cookie of request.cookies.getAll()) {
      if (cookie.name.startsWith("sb-") && cookie.name.includes("auth-token")) {
        response.cookies.set(cookie.name, "", {
          path: "/",
          maxAge: 0,
          sameSite: "lax",
          secure: process.env.NODE_ENV === "production",
        });
      }
    }

    return response;
  } catch (error) {
    console.error("[POST /api/cliente/logout] Erro:", error);
    return NextResponse.json(
      { erro: "Erro ao sair da conta" },
      { status: 500 },
    );
  }
}
