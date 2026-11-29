import { screen, within } from '@testing-library/react'
import { afterEach, describe, expect, it } from 'vitest'
import { readDemo } from '../../../data/demo/session.ts'
import { EMPTY_PLANS, plansReducer } from '../../../lib/plans.ts'
import { connectionsReducer, EMPTY_CONNECTIONS } from '../../../lib/pods/connections.ts'
import { startTestDemo } from '../../../test/demo.ts'
import { renderApp } from '../../../test/renderApp.tsx'

afterEach(() => {
  localStorage.clear()
})

describe('the demo', () => {
  it('starts from welcome and points to where the story begins', async () => {
    const { user } = renderApp('/app/welcome')
    await user.click(await screen.findByRole('button', { name: 'Try the demo' }))
    expect(await screen.findByRole('heading', { name: 'Hi, Alex' })).toBeInTheDocument()
    const bar = screen.getByRole('complementary', { name: 'Demo controls' })
    expect(bar).toHaveTextContent('Made-up people and events')
    expect(within(bar).getByRole('status')).toHaveTextContent(/^Now: /)
    await user.click(within(bar).getByRole('link', { name: 'Start: open Founders’ build night →' }))
    expect(
      await screen.findByRole('heading', { level: 1, name: 'Founders’ build night' }),
    ).toBeInTheDocument()
  })

  it('switches story, resets and exits from its options', async () => {
    const { user } = renderApp('/app/sign-in')
    await user.click(await screen.findByRole('button', { name: 'Try the demo' }))
    expect(await screen.findByRole('heading', { name: 'Hi, Alex' })).toBeInTheDocument()
    await user.click(screen.getByText('Options'))
    await user.selectOptions(screen.getByLabelText('Story'), 'new-in-town')
    expect(await screen.findByRole('heading', { name: 'Hi, Robin' })).toBeInTheDocument()
    expect(readDemo()?.scenarioId).toBe('new-in-town')
    await user.click(screen.getByText('Options'))
    await user.click(screen.getByRole('button', { name: 'Reset demo' }))
    expect(readDemo()?.offset).toBe(0)
    await user.click(screen.getByText('Options'))
    await user.click(screen.getByRole('button', { name: 'Exit demo' }))
    expect(await screen.findByRole('button', { name: 'Try the demo' })).toBeInTheDocument()
    expect(readDemo()).toBeNull()
  })

  it('skips to the next moment, says where it went, and knows when the story is done', async () => {
    startTestDemo('collaborators')
    const optedIn = connectionsReducer(EMPTY_CONNECTIONS, {
      type: 'opt-in',
      eventId: 'collab-build-1',
      optIn: { intents: ['find-collaborators'], mode: 'group' },
      podAnswer: { prompt: 'Ask me about', answer: 'maps' },
    })
    const { user, unmount } = renderApp('/app/feed', { demo: true, connections: optedIn })
    await user.click(
      await screen.findByRole('button', {
        name: 'Next: The pod forms for Founders’ build night →',
      }),
    )
    expect(screen.getByRole('status')).toHaveTextContent(/^Skipped to /)
    unmount()

    startTestDemo('collaborators', 2000)
    renderApp('/app/feed', { demo: true, connections: optedIn })
    expect(
      await screen.findByText('Nothing to skip to. Your next step is on screen.'),
    ).toBeInTheDocument()
  })

  it('hides the per-event skip links, because Next moves every screen at once', async () => {
    startTestDemo('collaborators')
    const optedIn = connectionsReducer(EMPTY_CONNECTIONS, {
      type: 'opt-in',
      eventId: 'collab-build-1',
      optIn: { intents: ['find-collaborators'], mode: 'group' },
      podAnswer: { prompt: 'Ask me about', answer: 'maps' },
    })
    const going = plansReducer(EMPTY_PLANS, {
      type: 'answer-going',
      eventId: 'collab-build-1',
      answer: 'going',
    })
    renderApp('/app/events/collab-build-1', { demo: true, connections: optedIn, plans: going })
    expect((await screen.findAllByText(/pod forms/i)).length).toBeGreaterThan(0)
    expect(screen.queryByText(/Skip to when the pod forms/)).not.toBeInTheDocument()
  })
})
