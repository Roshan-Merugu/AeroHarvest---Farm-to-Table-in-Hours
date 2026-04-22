// Supabase client — reads VITE_SUPABASE_ANON_KEY (preferred) or VITE_SUPABASE_PUBLISHABLE_KEY (Lovable Cloud default).
import { createClient } from '@supabase/supabase-js';
import type { Database } from './types';

const SUPABASE_URL = import.meta.env.VITE_SUPABASE_URL as string | undefined;
const SUPABASE_ANON_KEY =
  (import.meta.env.VITE_SUPABASE_ANON_KEY as string | undefined) ||
  (import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY as string | undefined);

if (!SUPABASE_URL || !SUPABASE_ANON_KEY) {
  // Surface a clear error at boot instead of silently failing later.
  // eslint-disable-next-line no-console
  console.error(
    '[supabase] Missing env vars. Expected VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY (or VITE_SUPABASE_PUBLISHABLE_KEY).',
    { hasUrl: !!SUPABASE_URL, hasKey: !!SUPABASE_ANON_KEY },
  );
  throw new Error('Supabase client not configured: missing VITE_SUPABASE_URL or VITE_SUPABASE_ANON_KEY.');
}

// Import like: import { supabase } from "@/integrations/supabase/client";
export const supabase = createClient<Database>(SUPABASE_URL, SUPABASE_ANON_KEY, {
  auth: {
    storage: localStorage,
    persistSession: true,
    autoRefreshToken: true,
  },
});
