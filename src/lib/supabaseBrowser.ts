"use client";

import { createBrowserClient } from "@supabase/ssr";
import type { SupabaseClient } from "@supabase/supabase-js";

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

let cachedClient: SupabaseClient | null = null;

export function getSupabaseBrowser(): SupabaseClient | null {
  if (cachedClient) return cachedClient;

  const url = stripQuotes(process.env.NEXT_PUBLIC_SUPABASE_URL);
  const key = stripQuotes(process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY);

  if (!url || !key || !/^https?:\/\//i.test(url)) {
    return null;
  }

  cachedClient = createBrowserClient(url, key);
  return cachedClient;
}
