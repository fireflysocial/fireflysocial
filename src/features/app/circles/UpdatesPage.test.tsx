import { screen, within } from '@testing-library/react'
import { afterEach, describe, expect, it } from 'vitest'
import { connectionsReducer, EMPTY_CONNECTIONS } from '../../../lib/pods/connections.ts'
import { demoConnection, startTestDemo } from '../../../test/demo.ts'
import { NOW } from '../../../test/fixtures.ts'
import { renderApp, vancouverProfile } from '../../../test/renderApp.tsx'

const HOUR = 60 * 60 * 1000

afterEach(() => {
  localStorage.clear()
})

/** Sam and Alex became a circle after the first build night; it's now `hours` after the start. */
function circleWithSam(hours: number) {
  const events = startTestDemo('collaborators', hours)
  const first = events.find((e) => e.id === 'collab-build-1')
  return connectionsReducer(
    {
      ...EMPTY_CONNECTIONS,
      optIns: { 'collab-build-1': { intents: ['find-collaborators'], mode: 'group' } },
    },
    {
      type: 'picks-sent',
      eventId: 'collab-build-1',
      connections: [demoConnection('collab-sam', 'Sam', first)],
      at: new Date(NOW.getTime() + 62 * HOUR).toISOString(),
    },
  )
}

describe('updates', () => {
  it('stays out of the way until there’s something to say', async () => {
    renderApp('/app/feed', { profile: vancouverProfile() })
    expect(await screen.findByRole('heading', { name: /^Hi, / })).toBeInTheDocument()
    expect(screen.queryByRole('link', { name: /^Updates/ })).not.toBeInTheDocument()
  })

  it('shows a quiet dot for something new, lists it, then marks it seen', async () => {
    const { user } = renderApp('/app/feed', { demo: true, connections: circleWithSam(90) })
    await user.click(await screen.findByRole('link', { name: 'Updates, something new' }))
    expect(await screen.findByRole('heading', { name: 'Updates' })).toBeInTheDocument()
    const list = screen.getByRole('list')
    expect(within(list).getAllByText(/^New ·/).length).toBeGreaterThan(0)
    expect(
      within(list).getByRole('link', { name: 'You and Sam both want to keep meeting.' }),
    ).toHaveAttribute('href', '/app/circles/circle-collab-sam')
    expect(
      within(list).getByRole('link', {
        name: 'Founders’ build night is on Saturday evening. Go together with Sam?',
      }),
    ).toBeInTheDocument()
    expect(
      within(list).getByRole('link', {
        name: 'How was Founders’ build night? Anyone you’d like to keep meeting?',
      }),
    ).toHaveAttribute('href', '/app/events/collab-build-1/pod')

    await user.click(screen.getByRole('link', { name: 'Feed' }))
    expect(await screen.findByRole('link', { name: 'Updates' })).toBeInTheDocument()
    await user.click(screen.getByRole('link', { name: 'Updates' }))
    expect(await screen.findByRole('heading', { name: 'Updates' })).toBeInTheDocument()
    expect(screen.queryByText(/^New ·/)).not.toBeInTheDocument()
  })

  it('explains what will show up, when nothing has yet', async () => {
    renderApp('/app/updates', { profile: vancouverProfile() })
    expect(
      await screen.findByText(/this is where you hear from the people you met/),
    ).toBeInTheDocument()
  })
})
