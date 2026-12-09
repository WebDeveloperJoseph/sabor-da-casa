import { cookies, headers } from "next/headers";
import { createServerClient } from "@supabase/ssr";

function stripQuotes(v?: string) {
  if (!v) return v;
  const trimmed = v.trim();
  if (
    (trimmed.startsWith('"') && trimmed.endsWith('"')) ||
    (trimmed.startsWith("'") && trimmed.endsWith("'"))
  ) {
    return trimmed.slice(1, -1);
  }
  return trimmed;
}

export function getSupabaseEnv() {
  const url = stripQuotes(process.env.NEXT_PUBLIC_SUPABASE_URL);
  const key = stripQuotes(process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY);
  const valid = Boolean(url && key && /^https?:\/\//i.test(url));
  return { url, key, valid };
}

function assertValidSupabaseEnv() {
  const { url, key } = getSupabaseEnv();

  if (!url) {
    throw new Error(
      "Configuração inválida: NEXT_PUBLIC_SUPABASE_URL não definida no ambiente.",
    );
  }
  if (!/^https?:\/\//i.test(url)) {
    throw new Error(
      "Configuração inválida: NEXT_PUBLIC_SUPABASE_URL deve iniciar com http(s) e não conter aspas. Ex: https://xxxx.supabase.co",
    );
  }
  if (!key) {
    throw new Error(
      "Configuração inválida: NEXT_PUBLIC_SUPABASE_ANON_KEY não definida no ambiente.",
    );
  }

  return { url, key };
}

export async function getSupabaseServer() {
  const cookieStore = await cookies();
  const { url, key } = assertValidSupabaseEnv();

  return createServerClient(url, key, {
    cookies: {
      getAll() {
        return cookieStore.getAll();
      },
      setAll(cookiesToSet) {
        try {
          cookiesToSet.forEach(({ name, value, options }) => {
            cookieStore.set(name, value, options);
          });
        } catch {
          // Pode falhar em Server Components (read-only cookies); ignorar com segurança
        }
      },
    },
  });
}

export async function getSupabaseServerSafe() {
  const { valid } = getSupabaseEnv();
  if (!valid) return null;
  try {
    return await getSupabaseServer();
  } catch {
    return null;
  }
}

export async function requireUser() {
  const headersList = await headers();
  const authHeader = headersList.get("authorization");

  // Se tem token no header, usar ele
  if (authHeader?.startsWith("Bearer ")) {
    const token = authHeader.substring(7);
    const { url, key } = assertValidSupabaseEnv();

    const { createClient } = await import("@supabase/supabase-js");
    const supabase = createClient(url, key);

    const {
      data: { user },
    } = await supabase.auth.getUser(token);
    return { supabase, user };
  }

  // Caso contrário, tentar via cookies
  const supabase = await getSupabaseServer();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  return { supabase, user };
}
