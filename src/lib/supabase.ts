import { createClient, type SupabaseClient } from '@supabase/supabase-js';

function cleanEnvValue(value: unknown): string | undefined {
  if (typeof value !== 'string') return undefined;
  const trimmed = value.trim().replace(/^["']|["']$/g, '').trim();
  return trimmed || undefined;
}

const rawSupabaseUrl = cleanEnvValue(import.meta.env.VITE_SUPABASE_URL);
const supabaseUrl = rawSupabaseUrl?.replace(/\/+$/, '');
const supabaseAnonKey = cleanEnvValue(import.meta.env.VITE_SUPABASE_ANON_KEY);

export const supabaseConfigError: string | null =
  supabaseUrl && supabaseUrl.includes('supabase.com/dashboard')
    ? 'VITE_SUPABASE_URL is set to the Supabase dashboard URL. Use your Project API URL (https://<project-ref>.supabase.co) from Project Settings → API.'
    : null;

export const isSupabaseConfigured = Boolean(
  supabaseUrl &&
    supabaseAnonKey &&
    !supabaseConfigError &&
    supabaseUrl.startsWith('http') &&
    supabaseAnonKey.length > 16
);

export const supabase: SupabaseClient | null = isSupabaseConfigured
  ? createClient(supabaseUrl!, supabaseAnonKey!, {
      auth: {
        persistSession: true,
        autoRefreshToken: true,
        detectSessionInUrl: false,
      },
    })
  : null;
