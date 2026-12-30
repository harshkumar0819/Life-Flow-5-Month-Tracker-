import { createClient, SupabaseClient, User } from '@supabase/supabase-js';
import { JournalState } from '../types/journal';
import { normalizeJournalState } from './storage';

const rawUrl = (import.meta.env.VITE_SUPABASE_URL as string | undefined)?.trim() ?? '';
const rawKey = (import.meta.env.VITE_SUPABASE_ANON_KEY as string | undefined)?.trim() ?? '';

function validateSupabaseEnv(url: string, key: string): {
  valid: boolean;
  issue: string | null;
} {
  if (!url && !key) {
    return { valid: false, issue: null };
  }
  if (!url || !key) {
    return {
      valid: false,
      issue: 'Both VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY are required in .env.local.',
    };
  }
  if (!/^https:\/\/[a-z0-9-]+\.supabase\.co\/?$/i.test(url)) {
    return {
      valid: false,
      issue:
        'VITE_SUPABASE_URL must be your bare Supabase Project URL (like https://your-project-id.supabase.co) starting with https://.',
    };
  }
  if (/YOUR_|your-|example|xxxx|placeholder/i.test(key) || key.length < 30) {
    return {
      valid: false,
      issue:
        'VITE_SUPABASE_ANON_KEY looks like a placeholder or is too short. Copy the real anon/publishable key from Supabase Project Settings → API.',
    };
  }
  if (/^sb_secret_/i.test(key) || /service_role/i.test(key)) {
    return {
      valid: false,
      issue:
        'Security block: Do NOT put a service_role / secret key in frontend env vars. Use only the public anon / publishable key.',
    };
  }
  return { valid: true, issue: null };
}

const envCheck = validateSupabaseEnv(rawUrl, rawKey);

export const isSupabaseConfigured = envCheck.valid;
export const supabaseConfigIssue = envCheck.issue;

let client: SupabaseClient | null = null;

export function getSupabaseClient(): SupabaseClient | null {
  if (!isSupabaseConfigured) return null;
  if (!client) {
    client = createClient(rawUrl, rawKey, {
      auth: {
        persistSession: true,
        autoRefreshToken: true,
        detectSessionInUrl: true,
      },
      global: {
        fetch: (input, init) => fetch(input, { ...init, cache: 'no-store' }),
      },
    });
  }
  return client;
}

export async function getCurrentUser(): Promise<User | null> {
  const supabase = getSupabaseClient();
  if (!supabase) return null;
  const { data, error } = await supabase.auth.getUser();
  if (error) return null;
  return data.user ?? null;
}

export async function pullRemoteState(userId: string): Promise<{
  state: JournalState | null;
  updatedAt: string | null;
  error: string | null;
}> {
  const supabase = getSupabaseClient();
  if (!supabase) return { state: null, updatedAt: null, error: 'Supabase is not configured.' };

  if (typeof navigator !== 'undefined' && !navigator.onLine) {
    return { state: null, updatedAt: null, error: 'You are currently offline.' };
  }

  const { data, error } = await supabase
    .from('journal_state')
    .select('state, updated_at')
    .eq('user_id', userId)
    .maybeSingle();

  if (error) {
    return { state: null, updatedAt: null, error: error.message };
  }
  if (!data || !data.state) {
    return { state: null, updatedAt: null, error: null };
  }
  return {
    state: normalizeJournalState(data.state),
    updatedAt: typeof data.updated_at === 'string' ? data.updated_at : null,
    error: null,
  };
}

export async function pushRemoteState(
  userId: string,
  state: JournalState
): Promise<{ error: string | null; updatedAt: string | null }> {
  const supabase = getSupabaseClient();
  if (!supabase) return { error: 'Supabase is not configured.', updatedAt: null };

  if (typeof navigator !== 'undefined' && !navigator.onLine) {
    return { error: 'You are currently offline.', updatedAt: null };
  }

  const payload = {
    user_id: userId,
    state,
    updated_at: state.updatedAt || new Date().toISOString(),
  };

  const { data, error } = await supabase
    .from('journal_state')
    .upsert(payload, { onConflict: 'user_id' })
    .select('updated_at')
    .single();

  if (error) return { error: error.message, updatedAt: null };
  return { error: null, updatedAt: typeof data?.updated_at === 'string' ? data.updated_at : null };
}
