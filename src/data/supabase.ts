import { createClient, type SupabaseClient } from '@supabase/supabase-js'
import type { SupabaseConfig } from '../lib/env.ts'
import { authStorage } from '../lib/platform/index.ts'
import type { Database } from '../types/database.ts'

export type FireflyClient = SupabaseClient<Database>

/** Where supabase-js keeps the session, so signing out and deleting can clear it. */
export const AUTH_STORAGE_KEY = 'firefly.auth'

/**
 * The Supabase client. Only the publishable key ever reaches the app (CLAUDE.md §7). Sign-in is an
 * email and password, so no session ever arrives in the URL. The session is kept through the
 * pluggable storage adapter in src/lib/platform (CLAUDE.md §9), which works in the iOS and Android
 * apps too. `fetch` is injectable
 * so tests can answer at the HTTP boundary without a network.
 */
export function createSupabase(config: SupabaseConfig, fetchImpl?: typeof fetch): FireflyClient {
  return createClient<Database>(config.url, config.key, {
    auth: {
      storage: authStorage,
      storageKey: AUTH_STORAGE_KEY,
      persistSession: true,
      autoRefreshToken: true,
      detectSessionInUrl: false,
    },
    ...(fetchImpl ? { global: { fetch: fetchImpl } } : {}),
  })
}
