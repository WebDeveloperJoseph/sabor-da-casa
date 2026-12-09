import { NextResponse } from "next/server";
import { getSupabaseServerSafe } from "@/lib/supabaseServer";

export async function POST() {
  try {
    const supabase = await getSupabaseServerSafe();
    if (supabase) {
      await supabase.auth.signOut();
    }
    return NextResponse.json({ ok: true });
  } catch (error) {
    console.error("[POST /api/cliente/logout] Erro:", error);
    return NextResponse.json(
      { erro: "Erro ao sair da conta" },
      { status: 500 },
    );
  }
}
