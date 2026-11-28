import { Capacitor } from '@capacitor/core'
import { screen, waitFor } from '@testing-library/react'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { fakeAccount } from '../../test/fakeAccount.ts'
import { renderApp, vancouverProfile } from '../../test/renderApp.tsx'

afterEach(() => {
  localStorage.clear()
})

describe('welcome', () => {
  it('says what Firefly is, then offers sign-up and log-in', () => {
    renderApp('/app/welcome')
    expect(
      screen.getByRole('heading', { name: 'Your people are out there. Let’s find them.' }),
    ).toBeInTheDocument()
    expect(screen.getByText(/an email and a password/)).toBeInTheDocument()
    expect(screen.getByRole('link', { name: /Get started/ })).toHaveAttribute(
      'href',
      '/app/sign-in',
    )
    expect(screen.getByRole('link', { name: 'I already have an account' })).toHaveAttribute(
      'href',
      '/app/sign-in?mode=login',
    )
  })
})

describe('signing up and logging in', () => {
  const emailField = () => screen.getByLabelText('Email')
  const passwordField = () => screen.getByLabelText('Password')

  it('creates an account with an email and password, then starts onboarding', async () => {
    const { user, router, account } = renderApp('/app/sign-in')
    expect(screen.getByRole('heading', { name: 'Create your account' })).toBeInTheDocument()
    expect(passwordField()).toHaveAttribute('autocomplete', 'new-password')
    expect(passwordField()).toHaveAccessibleDescription('At least 8 characters.')

    await user.click(screen.getByRole('button', { name: /Create account/ }))
    expect(screen.getByRole('alert')).toHaveTextContent('Enter your email address.')
    expect(emailField()).toHaveAttribute('aria-invalid', 'true')
    expect(emailField()).toHaveAccessibleDescription('Enter your email address.')
    expect(passwordField()).toHaveAccessibleDescription('At least 8 characters.')

    await user.type(emailField(), ' Sam@Example.COM ')
    await user.type(passwordField(), 'short')
    await user.click(screen.getByRole('button', { name: /Create account/ }))
    expect(screen.getByRole('alert')).toHaveTextContent('Use at least 8 characters.')
    expect(passwordField()).toHaveAttribute('aria-invalid', 'true')
    expect(emailField()).toHaveAttribute('aria-invalid', 'false')
    expect(account.attempts).toEqual([])

    await user.type(passwordField(), ' and long')
    await user.click(screen.getByRole('button', { name: /Create account/ }))
    expect(account.attempts).toEqual([
      { kind: 'signUp', email: 'Sam@example.com', password: 'short and long' },
    ])
    await waitFor(() => {
      expect(router.state.location.pathname).toBe('/app/start/name')
    })
    expect(account.current()?.email).toBe('Sam@example.com')
  })

  it('logs someone who already has a profile in, straight to their feed', async () => {
    const account = fakeAccount()
    account.profiles.set('user-sam@example.com', vancouverProfile({ firstName: 'Sam' }))
    const { user, router } = renderApp('/app/sign-in?mode=login', { account })
    expect(screen.getByRole('heading', { name: 'Welcome back' })).toBeInTheDocument()
    expect(passwordField()).toHaveAttribute('autocomplete', 'current-password')
    expect(passwordField()).not.toHaveAccessibleDescription()
    await user.type(emailField(), 'sam@example.com')
    await user.type(passwordField(), 'correct horse')
    await user.click(screen.getByRole('button', { name: /Log in/ }))
    expect(await screen.findByRole('heading', { name: 'Hi, Sam' })).toBeInTheDocument()
    expect(router.state.location.pathname).toBe('/app/feed')
    expect(account.attempts.map((a) => a.kind)).toEqual(['logIn'])
  })

  it('shows and hides the password', async () => {
    const { user } = renderApp('/app/sign-in')
    const toggle = screen.getByRole('button', { name: 'Show password' })
    expect(passwordField()).toHaveAttribute('type', 'password')
    await user.click(toggle)
    expect(toggle).toHaveAttribute('aria-pressed', 'true')
    expect(passwordField()).toHaveAttribute('type', 'text')
    await user.click(toggle)
    expect(passwordField()).toHaveAttribute('type', 'password')
  })

  it('switches between creating an account and logging in, clearing any error', async () => {
    const { user, router } = renderApp('/app/sign-in')
    await user.click(screen.getByRole('button', { name: /Create account/ }))
    expect(screen.getByRole('alert')).toBeInTheDocument()
    await user.click(screen.getByRole('link', { name: 'Log in' }))
    expect(router.state.location.search).toBe('?mode=login')
    expect(screen.getByRole('heading', { name: 'Welcome back' })).toBeInTheDocument()
    expect(screen.queryByRole('alert')).not.toBeInTheDocument()
    await user.click(screen.getByRole('link', { name: 'Create an account' }))
    expect(screen.getByRole('heading', { name: 'Create your account' })).toBeInTheDocument()
  })

  it('explains each way creating an account can fail', async () => {
    const account = fakeAccount()
    const { user } = renderApp('/app/sign-in', { account })
    await user.type(emailField(), 'sam@example.com')
    await user.type(passwordField(), 'password1')
    const submit = () => user.click(screen.getByRole('button', { name: /Create account/ }))

    account.fail.signUp = 'taken'
    await submit()
    expect(screen.getByRole('alert')).toHaveTextContent('already an account with this email')
    expect(emailField()).toHaveAccessibleDescription(/already an account/)
    account.fail.signUp = 'weak-password'
    await submit()
    expect(screen.getByRole('alert')).toHaveTextContent('Choose a stronger password')
    expect(passwordField()).toHaveAttribute('aria-invalid', 'true')
    account.fail.signUp = 'rate-limited'
    await submit()
    expect(screen.getByRole('alert')).toHaveTextContent('Too many tries.')
    account.fail.signUp = 'network'
    await submit()
    expect(screen.getByRole('alert')).toHaveTextContent('You seem to be offline.')
    account.fail.signUp = 'unavailable'
    await submit()
    expect(screen.getByRole('alert')).toHaveTextContent('We couldn’t sign you in right now.')
    expect(screen.getByRole('button', { name: /Create account/ })).toBeEnabled()
    expect(account.current()).toBeNull()
  })

  it('says when the email and password don’t match', async () => {
    const account = fakeAccount()
    account.fail.logIn = 'wrong-password'
    const { user } = renderApp('/app/sign-in?mode=login', { account })
    await user.type(emailField(), 'sam@example.com')
    await user.type(passwordField(), 'not my password')
    await user.click(screen.getByRole('button', { name: /Log in/ }))
    expect(screen.getByRole('alert')).toHaveTextContent('That email and password don’t match.')
    expect(account.current()).toBeNull()
  })

  it('goes back to the landing page on the web, and the welcome screen in the apps', async () => {
    const web = renderApp('/app/sign-in')
    expect(screen.getByRole('link', { name: 'Back' })).toHaveAttribute('href', '/')
    web.unmount()
    vi.spyOn(Capacitor, 'isNativePlatform').mockReturnValue(true)
    const { user, router } = renderApp('/app/sign-in')
    await user.click(screen.getByRole('link', { name: 'Back' }))
    expect(router.state.location.pathname).toBe('/app/welcome')
  })
})
