import type { Page, Route } from '@playwright/test'

// A stand-in for Supabase at the HTTP boundary, so the E2E suite needs no database. It answers
// the few calls the app makes (sign up and log in with a password, profile read/upsert, delete
// account) from memory, per page. What the real database allows is
// covered by the pgTAP tests.

const USER_ID = '11111111-1111-4111-8111-111111111111'

const CORS = {
  'access-control-allow-origin': '*',
  'access-control-allow-headers': '*',
  'access-control-allow-methods': 'GET, POST, PATCH, DELETE, OPTIONS',
  'access-control-expose-headers': '*',
}

function session(email: string) {
  return {
    access_token: 'e2e-access-token',
    refresh_token: 'e2e-refresh-token',
    token_type: 'bearer',
    expires_in: 3600,
    expires_at: Math.floor(Date.now() / 1000) + 3600,
    user: {
      id: USER_ID,
      aud: 'authenticated',
      role: 'authenticated',
      email,
      app_metadata: {},
      user_metadata: {},
      created_at: '2026-11-28T00:00:00Z',
    },
  }
}

async function reply(route: Route, status: number, body?: unknown) {
  await route.fulfill({
    status,
    // Supabase sends its API version; without it, supabase-js ignores the error codes.
    headers: {
      ...CORS,
      'content-type': 'application/json',
      'x-supabase-api-version': '2024-01-01',
    },
    body: body === undefined ? '' : JSON.stringify(body),
  })
}

export interface FakeSupabase {
  /** Profile rows by user id, as the database would hold them. */
  rows: Map<string, Record<string, unknown>>
  /** Passwords by email, as Supabase Auth would hold them (hashed, there). */
  passwords: Map<string, string>
  /** Every sign-up and log-in attempt, in order. */
  attempts: { kind: 'signUp' | 'logIn'; email: string }[]
}

/** Answers Supabase calls from `page` in memory. Matches any host, so a real URL is never hit. */
export async function fakeSupabase(page: Page): Promise<FakeSupabase> {
  const state: FakeSupabase = { rows: new Map(), passwords: new Map(), attempts: [] }
  let signedInAs = 'alex@example.com'

  await page.route('**/auth/v1/**', async (route) => {
    const request = route.request()
    if (request.method() === 'OPTIONS') return reply(route, 204)
    const path = new URL(request.url()).pathname
    const body: unknown = request.postDataJSON()
    const fields = typeof body === 'object' && body !== null ? { ...body } : {}
    const email = 'email' in fields && typeof fields.email === 'string' ? fields.email : ''
    const password =
      'password' in fields && typeof fields.password === 'string' ? fields.password : ''
    // "Confirm email" is off, so signing up signs straight in.
    if (path.endsWith('/signup')) {
      state.attempts.push({ kind: 'signUp', email })
      if (state.passwords.has(email)) {
        return reply(route, 422, { code: 'user_already_exists', msg: 'User already registered' })
      }
      state.passwords.set(email, password)
      signedInAs = email
      return reply(route, 200, session(email))
    }
    if (
      path.endsWith('/token') &&
      new URL(request.url()).searchParams.get('grant_type') === 'password'
    ) {
      state.attempts.push({ kind: 'logIn', email })
      if (state.passwords.get(email) !== password) {
        return reply(route, 400, { code: 'invalid_credentials', msg: 'Invalid login credentials' })
      }
      signedInAs = email
      return reply(route, 200, session(email))
    }
    if (path.endsWith('/user') && request.method() === 'GET') {
      return reply(route, 200, session(signedInAs).user)
    }
    if (path.endsWith('/logout')) return reply(route, 204)
    return reply(route, 404, { msg: 'not faked' })
  })

  await page.route('**/rest/v1/**', async (route) => {
    const request = route.request()
    if (request.method() === 'OPTIONS') return reply(route, 204)
    const path = new URL(request.url()).pathname
    if (path.endsWith('/rpc/delete_my_account')) {
      state.rows.delete(USER_ID)
      return reply(route, 204)
    }
    if (path.endsWith('/profiles') && request.method() === 'GET') {
      const row = state.rows.get(USER_ID)
      return reply(route, 200, row ? [row] : [])
    }
    if (path.endsWith('/profiles') && request.method() === 'POST') {
      const row: unknown = request.postDataJSON()
      if (typeof row === 'object' && row !== null) state.rows.set(USER_ID, { ...row })
      return reply(route, 201)
    }
    return reply(route, 404, { message: 'not faked' })
  })

  return state
}

/** Starts the page already signed in, with this profile row saved. */
export async function signedInWith(page: Page, row: Record<string, unknown>) {
  const state = await fakeSupabase(page)
  state.rows.set(USER_ID, { id: USER_ID, ...row })
  const stored = JSON.stringify(session('alex@example.com'))
  await page.addInitScript((value) => {
    if (!localStorage.getItem('firefly.auth')) localStorage.setItem('firefly.auth', value)
  }, stored)
  return state
}
