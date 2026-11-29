import { TryDemo } from './demo/TryDemo.tsx'
import { useState, type SyntheticEvent } from 'react'
import { Link, Navigate, useSearchParams } from 'react-router'
import { ArrowIcon } from '../../components/ArrowIcon.tsx'
import type { AuthFailure } from '../../data/account.ts'
import { checkEmail } from '../../lib/email.ts'
import { checkPassword, MIN_PASSWORD_LENGTH } from '../../lib/password.ts'
import { isNativeApp } from '../../lib/platform/index.ts'
import { useAccountService } from './accountContext.ts'
import { useAppState } from './appState.ts'
import { GateScreen } from './GateScreen.tsx'

const FAILURES: Record<AuthFailure, string> = {
  'wrong-password': 'That email and password don’t match. Check them and try again.',
  taken: 'There’s already an account with this email. Log in instead.',
  'weak-password': 'Choose a stronger password: longer, and not one you use anywhere else.',
  'rate-limited': 'Too many tries. Wait a few minutes, then try again.',
  network: 'You seem to be offline. Check your connection and try again.',
  unavailable: 'We couldn’t sign you in right now. Please try again later.',
}

type Field = 'email' | 'password'

/**
 * Sign up and log in (v4 step 2): an email address and a password, with no confirmation email.
 * `?mode=login` is logging in; without it, creating an account. Once the account service reports
 * the person signed in, the app takes over (onboarding or the feed). Nothing leaves the app, so it
 * works the same on the web and inside the iOS and Android apps.
 */
export function SignInPage() {
  const { gate } = useAppState()
  const account = useAccountService()
  const [params] = useSearchParams()
  const returning = params.get('mode') === 'login'
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState<{ message: string; field: Field | null } | null>(null)

  if (gate === 'loading') return <GateScreen gate="loading" />
  // Signed in: the app decides what comes next.
  if (gate !== 'signed-out') return <Navigate to="/app" replace />

  const onSubmit = async (e: SyntheticEvent) => {
    e.preventDefault()
    const checkedEmail = checkEmail(email)
    if (!checkedEmail.ok) {
      setError({ message: checkedEmail.error, field: 'email' })
      return
    }
    const checkedPassword = checkPassword(password)
    if (!checkedPassword.ok) {
      setError({ message: checkedPassword.error, field: 'password' })
      return
    }
    setBusy(true)
    setError(null)
    const result = returning
      ? await account.logIn(checkedEmail.email, checkedPassword.password)
      : await account.signUp(checkedEmail.email, checkedPassword.password)
    // On success the gate changes and this page redirects; only a failure needs handling here.
    if (result.ok) return
    setBusy(false)
    setError({
      message: FAILURES[result.reason],
      field: result.reason === 'weak-password' ? 'password' : null,
    })
  }

  /** The error is read out with the field it's about, or with both when it's about neither. */
  const describedBy = (field: Field, hint?: string) => {
    const ids: string[] = []
    if (hint) ids.push(hint)
    if (error && (error.field ?? field) === field) ids.push('auth-error')
    return ids.length > 0 ? ids.join(' ') : undefined
  }
  const submitLabel = returning
    ? busy
      ? 'Logging in…'
      : 'Log in'
    : busy
      ? 'Creating your account…'
      : 'Create account'

  return (
    <main className="onboarding" id="main">
      <div className="onboarding__top">
        {/* On the web people arrive from the landing page; the apps open on the welcome screen. */}
        <Link className="text-link back" to={isNativeApp() ? '/app/welcome' : '/'}>
          <ArrowIcon direction="left" />
          Back
        </Link>
      </div>
      <form
        className="step"
        noValidate
        onSubmit={(e) => {
          void onSubmit(e)
        }}
      >
        <div className="step__intro stack stack--tight">
          <h1 className="title">{returning ? 'Welcome back' : 'Create your account'}</h1>
          <p className="a-muted">
            {returning
              ? 'Log in with your email and password.'
              : 'Your email and a password are all it takes.'}
          </p>
        </div>
        <div className="step__body stack">
          <label className="label2">
            <span className="small small--muted">Email</span>
            <input
              className="a-field a-field--small"
              type="email"
              inputMode="email"
              autoComplete="email"
              autoCapitalize="none"
              spellCheck={false}
              value={email}
              aria-describedby={describedBy('email')}
              aria-invalid={error?.field === 'email'}
              onChange={(e) => {
                setEmail(e.target.value)
              }}
            />
          </label>
          <div className="stack stack--tight">
            <label className="label2">
              <span className="small small--muted">Password</span>
              <input
                className="a-field a-field--small"
                type={showPassword ? 'text' : 'password'}
                autoComplete={returning ? 'current-password' : 'new-password'}
                autoCapitalize="none"
                spellCheck={false}
                value={password}
                aria-describedby={describedBy('password', returning ? undefined : 'password-hint')}
                aria-invalid={error?.field === 'password'}
                onChange={(e) => {
                  setPassword(e.target.value)
                }}
              />
            </label>
            <div className="row-actions">
              {!returning && (
                <p className="small small--muted" id="password-hint">
                  At least {MIN_PASSWORD_LENGTH} characters.
                </p>
              )}
              <button
                type="button"
                className="text-link small"
                aria-pressed={showPassword}
                onClick={() => {
                  setShowPassword((shown) => !shown)
                }}
              >
                Show password
              </button>
            </div>
          </div>
          {error && (
            <p className="field-error" id="auth-error" role="alert">
              {error.message}
            </p>
          )}
          <p className="small small--muted">
            {returning ? 'New here? ' : 'Already have an account? '}
            <Link
              className="text-link"
              to={returning ? '/app/sign-in' : '/app/sign-in?mode=login'}
              replace
              onClick={() => {
                setError(null)
              }}
            >
              {returning ? 'Create an account' : 'Log in'}
            </Link>
          </p>
        </div>
        <div className="onboarding__foot">
          <button type="submit" className="btn btn--glow" disabled={busy}>
            <span>{submitLabel}</span>
            <ArrowIcon direction="right" />
          </button>
        </div>
      </form>
      <TryDemo />
    </main>
  )
}
