import { createClient } from '@supabase/supabase-js';
import { isSupabaseAdminConfigured } from '@/config/env';

/**
 * Server-only Supabase admin client using SUPABASE_SECRET_KEY.
 * NEVER import this in Client Components or expose to the browser.
 */
export function createSupabaseAdminClient() {
  if (typeof window !== 'undefined') {
    throw new Error('createSupabaseAdminClient() cannot run in the browser');
  }
  if (!isSupabaseAdminConfigured()) {
    return null;
  }
  return createClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.SUPABASE_SECRET_KEY!,
    {
      auth: {
        autoRefreshToken: false,
        persistSession: false,
      },
    }
  );
}
