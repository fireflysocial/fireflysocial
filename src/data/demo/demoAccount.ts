import type { AccountService } from '../account.ts'
import type { Profile } from '../../lib/profile.ts'
import { parseProfile } from '../../lib/profile.ts'
import { readStored, writeStored, removeStored } from '../../lib/platform/index.ts'

/** No Supabase calls. Demo answers have their own device namespace. */
export function demoAccount(initial: Profile): AccountService {
  let profile = parseProfile(readStored('firefly.demo.profile')) ?? initial
  const listeners = new Set<Parameters<AccountService['watch']>[0]>()
  const signOut = () => {
    removeStored('firefly.demo.profile')
    for (const listener of listeners) listener(null)
    return Promise.resolve()
  }
  return {
    watch(listener) {
      listeners.add(listener)
      listener({ userId: 'demo', email: null })
      return () => {
        listeners.delete(listener)
      }
    },
    signUp: () => Promise.resolve({ ok: false, reason: 'unavailable' }),
    logIn: () => Promise.resolve({ ok: false, reason: 'unavailable' }),
    signOut,
    deleteAccount: signOut,
    cachedProfile: () => profile,
    loadProfile: () => Promise.resolve(profile),
    saveProfile(_id, next) {
      profile = next
      writeStored('firefly.demo.profile', next)
      return Promise.resolve()
    },
  }
}
