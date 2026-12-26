import { actions, getState } from './store';
import { getSupabase, supabaseConfigured } from './supabase';
import type { State } from './types';

export const syncAvailable = supabaseConfigured;

async function session() {
  const supabase = getSupabase();
  if (!supabase) throw new Error('Supabase is not configured. DreamSage is running locally.');
  const current = await supabase.auth.getSession();
  if (current.data.session) return { supabase, userId: current.data.session.user.id };
  const signed = await supabase.auth.signInAnonymously();
  if (signed.error || !signed.data.user) throw new Error(signed.error?.message ?? 'Could not start a Supabase session. Enable anonymous sign-in in the project.');
  return { supabase, userId: signed.data.user.id };
}

/** Uploads the current journal. Local data stays the source of truth until this succeeds. */
export async function pushJournal(): Promise<string> {
  const { supabase, userId } = await session();
  const payload = getState();
  const { error } = await supabase.from('dreamsage_journals').upsert({ user_id: userId, payload, updated_at: new Date().toISOString() });
  if (error) throw new Error(error.message);
  return 'Uploaded this journal to Supabase.';
}

/** Replaces local data with the last uploaded journal for this anonymous session. */
export async function pullJournal(): Promise<string> {
  const { supabase, userId } = await session();
  const { data, error } = await supabase.from('dreamsage_journals').select('payload').eq('user_id', userId).maybeSingle();
  if (error) throw new Error(error.message);
  if (!data?.payload) return 'Nothing is stored in Supabase for this session yet.';
  actions.restore(JSON.stringify({ app: 'dreamsage', data: data.payload as State }));
  return 'Downloaded the synced journal.';
}
