// Server-side only — imported exclusively from app/api routes.
import { SupabaseClient, createClient } from "@supabase/supabase-js";

let admin: SupabaseClient | null | undefined;

/** Service-role client for cache/usage writes. Null when env isn't configured. */
export function getAdmin(): SupabaseClient | null {
  if (admin !== undefined) return admin;
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY;
  admin =
    url && key
      ? createClient(url, key, { auth: { persistSession: false, autoRefreshToken: false } })
      : null;
  return admin;
}
