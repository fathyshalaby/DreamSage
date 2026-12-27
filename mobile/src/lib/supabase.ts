import { createClient, type SupabaseClient } from '@supabase/supabase-js';

const url = process.env.EXPO_PUBLIC_SUPABASE_URL?.trim();
const key = process.env.EXPO_PUBLIC_SUPABASE_ANON_KEY?.trim();

/** True only when both public keys are present. The app never requires them. */
export const supabaseConfigured = () => Boolean(url && key);

let client: SupabaseClient | null = null;

/** Returns null in local mode, so callers can stay on-device without extra branches everywhere. */
export function getSupabase(): SupabaseClient | null {
  if (!supabaseConfigured()) return null;
  if (!client) client = createClient(url!, key!, { auth: { persistSession: true, autoRefreshToken: true, detectSessionInUrl: false } });
  return client;
}
