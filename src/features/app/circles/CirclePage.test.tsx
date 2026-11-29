import { screen, within } from '@testing-library/react'
import { afterEach, describe, expect, it } from 'vitest'
import { loadConnections } from '../../../data/connections.ts'
import type { Circle } from '../../../lib/circles/circles.ts'
import {
  connectionsReducer,
  EMPTY_CONNECTIONS,
  type ConnectionsState,
} from '../../../lib/pods/connections.ts'
import { demoConnection, startTestDemo } from '../../../test/demo.ts'
import { NOW } from '../../../test/fixtures.ts'
import { renderApp, vancouverProfile } from '../../../test/renderApp.tsx'

const HOUR = 60 * 60 * 1000
/** Saturday night, after the scenario's first Founders' build night has ended. */
const AFTER_FIRST = 62

afterEach(() => {
  localStorage.clear()
})

/** The demo, just after the first event, with these people both choosing to keep meeting. */
function withCircles(
  people: [string, string][],
  { offset = AFTER_FIRST, eventId = 'collab-build-1' } = {},
): ConnectionsState {
  const events = startTestDemo('collaborators', offset)
  const event = events.find((e) => e.id === eventId)
  return connectionsReducer(EMPTY_CONNECTIONS, {
    type: 'picks-sent',
    eventId,
    connections: people.map(([id, name]) => demoConnection(id, name, event)),
    at: new Date(NOW.getTime() + offset * HOUR).toISOString(),
  })
}

const SAM: [string, string] = ['collab-sam', 'Sam']
const PRIYA: [string, string] = ['collab-priya', 'Priya']
const JORDAN: [string, string] = ['collab-jordan', 'Jordan']

function editCircle(state: ConnectionsState, id: string, change: Partial<Circle>) {
  return {
    ...state,
    circles: state.circles.map((c) => (c.id === id ? { ...c, ...change } : c)),
  }
}

/** Sam's circle with Priya joined, as an accepted invite leaves it. */
function onlyThree(state: ConnectionsState, change: Partial<Circle> = {}) {
  const merged = editCircle(state, 'circle-collab-sam', {
    members: ['collab-sam', 'collab-priya'],
    ...change,
  })
  return { ...merged, circles: merged.circles.filter((c) => c.id === 'circle-collab-sam') }
}

const next = () => screen.getByRole('button', { name: /^Next: / })

/** The first "Go together" on the page: the soonest suggestion. */
async function firstAsk(name: string) {
  const [button] = await screen.findAllByRole('button', { name })
  if (!button) throw new Error(`no ${name} button`)
  return button
}

describe('going together', () => {
  it('asks, hears back, goes, and counts the meeting', async () => {
    const { user, router } = renderApp('/app/circles/circle-collab-sam', {
      demo: true,
      connections: withCircles([SAM]),
    })
    expect(await screen.findByRole('heading', { name: 'You and Sam' })).toBeInTheDocument()
    expect(screen.getByText(/^You’re both here to find collaborators/)).toBeInTheDocument()
    expect(screen.getByText('Met once')).toBeInTheDocument()
    // One night per series, so the other suggestions offer something different.
    expect(screen.getAllByText(/It’s on again, where you met\./)).toHaveLength(1)
    expect(screen.getByRole('link', { name: 'Bouldering social' })).toBeInTheDocument()

    await user.click(await firstAsk('Go together with Sam?'))
    const plan = screen.getByRole('region', { name: 'Next plan' })
    expect(within(plan).getByRole('status')).toHaveTextContent('Asked Sam · waiting for an answer')

    expect(next()).toHaveTextContent('Next: Sam replies →')
    await user.click(next())
    expect(await within(plan).findByText(/Going with Sam\. Only your circle/)).toBeInTheDocument()

    await router.navigate('/app/plans')
    const going = await screen.findByRole('region', { name: 'Going' })
    expect(within(going).getByText('Going with Sam')).toBeInTheDocument()
    expect(screen.getByText('Next: Founders’ build night')).toBeInTheDocument()
    await router.navigate('/app/events/collab-build-2')
    const together = await screen.findByRole('list', { name: 'Going together' })
    expect(together).toHaveTextContent('Going with Sam')
    await router.navigate('/app/circles/circle-collab-sam')

    await user.click(await screen.findByRole('button', { name: /with Sam →$/ }))
    await user.click(screen.getByRole('button', { name: /^Next: After Founders’ build night/ }))
    expect(
      await screen.findByRole('heading', {
        name: 'Did you and Sam meet up at Founders’ build night?',
      }),
    ).toBeInTheDocument()
    await user.click(screen.getByRole('button', { name: 'Yes, we met' }))
    expect(await screen.findByText('Met 2 times')).toBeInTheDocument()
    expect(screen.queryByRole('region', { name: 'Next plan' })).not.toBeInTheDocument()
  })

  it('says it kindly when you miss each other', async () => {
    const { user } = renderApp('/app/circles/circle-collab-sam', {
      demo: true,
      connections: withCircles([SAM]),
    })
    await user.click(await firstAsk('Go together with Sam?'))
    await user.click(next())
    await user.click(await screen.findByRole('button', { name: /with Sam →$/ }))
    await user.click(next())
    await user.click(await screen.findByRole('button', { name: 'We missed each other' }))
    expect(await screen.findByText(/You missed each other last time/)).toBeInTheDocument()
    expect(screen.getByText('Met once')).toBeInTheDocument()
  })

  it('lets you choose who to ask from an event page, and handles a no', async () => {
    const { user, router } = renderApp('/app/events/collab-teardown', {
      demo: true,
      connections: withCircles([SAM, PRIYA]),
    })
    await user.click(await screen.findByRole('button', { name: 'Go together?' }))
    await user.click(screen.getByRole('button', { name: 'Cancel' }))
    await user.click(screen.getByRole('button', { name: 'Go together?' }))
    const who = screen.getByRole('group', { name: 'Who to ask' })
    expect(within(who).getByText(/Only this event is shared/)).toBeInTheDocument()
    await user.click(within(who).getByRole('button', { name: 'Ask Priya' }))
    expect(screen.getByText('Asked Priya · waiting for an answer')).toBeInTheDocument()

    await user.click(next())
    expect(await screen.findByText(/Not this one\. You can ask again/)).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Go together?' })).toBeInTheDocument()

    await router.navigate('/app/circles/circle-collab-priya')
    expect(
      await screen.findByText(
        'Product teardown breakfast didn’t work out. There’s another chance below.',
      ),
    ).toBeInTheDocument()
  })
})

describe('making it three', () => {
  it('invites someone you keep meeting, and welcomes them once everyone agrees', async () => {
    const { user, router } = renderApp('/app/circles/circle-collab-sam', {
      demo: true,
      connections: withCircles([SAM, PRIYA]),
    })
    const invite = await screen.findByRole('region', { name: 'Make it three?' })
    await user.click(within(invite).getByRole('button', { name: 'Invite someone' }))
    await user.click(within(invite).getByRole('button', { name: 'Cancel' }))
    await user.click(within(invite).getByRole('button', { name: 'Invite someone' }))
    await user.click(within(invite).getByRole('button', { name: 'Invite Priya' }))
    expect(screen.getByText('Invited Priya · waiting for everyone to say yes')).toBeInTheDocument()

    expect(next()).toHaveTextContent('Everyone answers the invite')
    await user.click(next())
    expect(await screen.findByText('Priya is in. Your circle is three now.')).toBeInTheDocument()
    expect(screen.getByRole('heading', { name: 'You and Sam and Priya' })).toBeInTheDocument()
    await user.click(screen.getByRole('button', { name: 'OK' }))
    expect(screen.queryByRole('region', { name: 'Make it three?' })).not.toBeInTheDocument()

    await router.navigate('/app/plans')
    const circles = await screen.findByRole('region', { name: 'Your circles' })
    expect(within(circles).getAllByRole('link')).toHaveLength(1)
    expect(within(circles).getByRole('link', { name: 'Sam and Priya' })).toBeInTheDocument()
  })

  it('never says who said no', async () => {
    const { user } = renderApp('/app/circles/circle-collab-sam', {
      demo: true,
      connections: withCircles([SAM, JORDAN]),
    })
    await user.click(await screen.findByRole('button', { name: 'Invite someone' }))
    await user.click(screen.getByRole('button', { name: 'Invite Jordan' }))
    await user.click(next())
    expect(
      await screen.findByText('That invite didn’t come together. Your circle stays just as it is.'),
    ).toBeInTheDocument()
    await user.click(screen.getByRole('button', { name: 'OK' }))
    expect(screen.getByRole('region', { name: 'Make it three?' })).toBeInTheDocument()
  })

  it('explains when there’s nobody to invite yet', async () => {
    renderApp('/app/circles/circle-collab-sam', { demo: true, connections: withCircles([SAM]) })
    expect(await screen.findByText(/you can invite them here to make it three/)).toBeInTheDocument()
  })
})

describe('the circle page', () => {
  const three = ['a', 'b', 'c'].map((eventId) => ({
    eventId,
    title: eventId,
    at: NOW.toISOString(),
  }))

  it('marks an established circle and shows what members shared', async () => {
    const view = renderApp('/app/circles/circle-collab-sam', {
      demo: true,
      connections: editCircle(withCircles([SAM]), 'circle-collab-sam', { history: three }),
    })
    expect(await screen.findByText('Met 3 times')).toBeInTheDocument()
    expect(
      screen.getByText(/This is a circle that lasts: Sam is part of your weeks/),
    ).toBeInTheDocument()
    expect(screen.getByText('LinkedIn: linkedin.com/in/example-sam')).toBeInTheDocument()
    expect(screen.getByRole('link', { name: 'Share a way to stay in touch' })).toHaveAttribute(
      'href',
      '/app/people/collab-sam',
    )
    await view.router.navigate('/app/plans')
    expect(await screen.findByText('Met 3 times · established')).toBeInTheDocument()
    view.unmount()
    renderApp('/app/circles/circle-collab-sam', {
      demo: true,
      connections: onlyThree(withCircles([SAM, PRIYA]), { history: three }),
    })
    expect(await screen.findByText(/Sam and Priya are part of your weeks/)).toBeInTheDocument()
  })

  it('says every week for a recurring event it hasn’t met at, and when nothing fits', async () => {
    const view = renderApp('/app/circles/circle-collab-sam', {
      demo: true,
      connections: withCircles([SAM], { offset: 140, eventId: 'collab-boulder' }),
    })
    expect((await screen.findAllByText(/It happens every week\./)).length).toBeGreaterThan(0)
    view.unmount()
    renderApp('/app/circles/circle-collab-sam', {
      demo: true,
      connections: withCircles([SAM], { offset: 900 }),
    })
    expect(await screen.findByText(/Nothing that fits you both right now/)).toBeInTheDocument()
  })

  it('says all for a circle of three with nothing coming up', async () => {
    renderApp('/app/circles/circle-collab-sam', {
      demo: true,
      connections: onlyThree(withCircles([SAM, PRIYA], { offset: 900 })),
    })
    expect(await screen.findByText(/Nothing that fits you all right now/)).toBeInTheDocument()
  })

  it.each(['Block Sam', 'Report Sam', 'Leave this circle'])(
    'closes a circle of two on %s',
    async (name) => {
      const { user } = renderApp('/app/circles/circle-collab-sam', {
        demo: true,
        connections: withCircles([SAM]),
      })
      await user.click(await screen.findByRole('button', { name }))
      expect(await screen.findByRole('heading', { name: 'Your plans' })).toBeInTheDocument()
      expect(screen.queryByRole('link', { name: 'Sam' })).not.toBeInTheDocument()
    },
  )

  it('keeps a circle of three going when one person is blocked', async () => {
    const { user } = renderApp('/app/circles/circle-collab-sam', {
      demo: true,
      connections: onlyThree(withCircles([SAM, PRIYA])),
    })
    await user.click(await screen.findByRole('button', { name: 'Block Priya' }))
    expect(await screen.findByRole('heading', { name: 'You and Sam' })).toBeInTheDocument()
    expect(loadConnections('firefly.demo.').blocked).toEqual(['collab-priya'])
  })

  it('copes with plans for events that are no longer listed', async () => {
    const plan = (eventId: string, status: 'accepted' | 'declined') => ({
      eventId,
      members: ['collab-sam'],
      askedAt: 1,
      replyAt: 1,
      status,
    })
    renderApp('/app/circles/circle-collab-sam', {
      demo: true,
      connections: editCircle(withCircles([SAM]), 'circle-collab-sam', {
        plans: [plan('gone', 'accepted'), plan('also-gone', 'declined')],
      }),
    })
    expect(
      await screen.findByText('That one didn’t work out. There’s another chance below.'),
    ).toBeInTheDocument()
    expect(screen.queryByRole('region', { name: 'Next plan' })).not.toBeInTheDocument()
  })

  it('sends unknown circles back to Plans', async () => {
    renderApp('/app/circles/missing', { profile: vancouverProfile() })
    expect(await screen.findByRole('heading', { name: 'Your plans' })).toBeInTheDocument()
  })
})
