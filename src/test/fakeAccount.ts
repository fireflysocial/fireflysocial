import type { Account, AccountService, AuthFailure } from '../data/account.ts'
import type { Profile } from '../lib/profile.ts'

export const TEST_ACCOUNT: Account = { userId: 'user-1', email: 'alex@example.com' }

interface Options {
  account?: Account | null
  profile?: Profile | null
}

/**
 * An in-memory account service for component tests: the module boundary the app talks to (CLAUDE.md
 * §6), so no Supabase internals are mocked. Flip `fail` to simulate a flaky network, and set
 * `holdLoad` to keep a profile load pending.
 */
export function fakeAccount({ account = null, profile = null }: Options = {}) {
  let current = account
  const profiles = new Map<string, Profile>()
  if (account && profile) profiles.set(account.userId, profile)
  const cache = new Map(profiles)
  const listeners = new Set<(account: Account | null) => void>()
  const fail: {
    signUp: AuthFailure | null
    logIn: AuthFailure | null
    loadProfile: boolean
    saveProfile: boolean
    deleteAccount: boolean
  } = {
    signUp: null,
    logIn: null,
    loadProfile: false,
    saveProfile: false,
    deleteAccount: false,
  }
  const attempts: { kind: 'signUp' | 'logIn'; email: string; password: string }[] = []
  let releaseLoad: (() => void) | null = null
  const control = { holdLoad: false }

  const setAccount = (next: Account | null) => {
    current = next
    for (const listener of listeners) listener(next)
  }

  const service: AccountService = {
    watch(listener) {
      listeners.add(listener)
      listener(current)
      return () => {
        listeners.delete(listener)
      }
    },
    signUp(email, password) {
      attempts.push({ kind: 'signUp', email, password })
      if (fail.signUp) return Promise.resolve({ ok: false, reason: fail.signUp })
      setAccount({ userId: `user-${email}`, email })
      return Promise.resolve({ ok: true })
    },
    logIn(email, password) {
      attempts.push({ kind: 'logIn', email, password })
      if (fail.logIn) return Promise.resolve({ ok: false, reason: fail.logIn })
      setAccount({ userId: `user-${email}`, email })
      return Promise.resolve({ ok: true })
    },
    signOut() {
      cache.clear()
      setAccount(null)
      return Promise.resolve()
    },
    cachedProfile: (userId) => cache.get(userId) ?? null,
    async loadProfile(userId) {
      if (control.holdLoad) {
        await new Promise<void>((resolve) => {
          releaseLoad = resolve
        })
      }
      if (fail.loadProfile) throw new Error('offline')
      return profiles.get(userId) ?? null
    },
    saveProfile(userId, next) {
      if (fail.saveProfile) return Promise.reject(new Error('offline'))
      profiles.set(userId, next)
      cache.set(userId, next)
      return Promise.resolve()
    },
    deleteAccount() {
      if (fail.deleteAccount) return Promise.reject(new Error('offline'))
      if (current) profiles.delete(current.userId)
      cache.clear()
      setAccount(null)
      return Promise.resolve()
    },
  }

  return {
    service,
    fail,
    control,
    attempts,
    profiles,
    cache,
    signIn: setAccount,
    release: () => releaseLoad?.(),
    current: () => current,
  }
}

export type FakeAccount = ReturnType<typeof fakeAccount>
