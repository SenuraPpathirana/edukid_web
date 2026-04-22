import { createClient } from '@supabase/supabase-js';

const normalizeEnvValue = (value?: string) => {
  if (!value) return '';

  return value
    .trim()
    .replace(/^['"]|['"]$/g, '')
    .replace(/[\u200B-\u200D\uFEFF]/g, '');
};

const supabaseUrl = normalizeEnvValue(import.meta.env.VITE_SUPABASE_URL as string | undefined);
const supabaseAnonKey = normalizeEnvValue(import.meta.env.VITE_SUPABASE_ANON_KEY as string | undefined);

if (!supabaseUrl || !supabaseAnonKey) {
  throw new Error('Supabase client is not configured. Set VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY.');
}

export const supabase = createClient(supabaseUrl, supabaseAnonKey, {
  auth: {
    persistSession: false,
    autoRefreshToken: false,
  },
});
