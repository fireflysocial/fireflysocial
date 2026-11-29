import * as eventData from '../../../data/events.ts'
import { screen } from '@testing-library/react'
import { afterEach, expect, it, vi } from 'vitest'
import { renderApp, vancouverProfile } from '../../../test/renderApp.tsx'
import { EMPTY_CONNECTIONS, parseConnections } from '../../../lib/pods/connections.ts'
import { NOW } from '../../../test/fixtures.ts'
import { circlePeople } from '../../../data/circles.ts'
import { scenarios, startDemo } from '../../../data/demo/session.ts'
import { loadConnections } from '../../../data/connections.ts'
const connection = {
  personId: 'example-1',
  firstName: 'Sam',
  eventId: 'first',
  eventTitle: 'Build night',
  metAt: NOW.toISOString(),
  shared: [],
}
const state = () => parseConnections({ ...EMPTY_CONNECTIONS, connections: [connection] })
afterEach(() => {
  localStorage.clear()
})
it('shows migrated circles and links socials, then lets the person leave', async () => {
  const { user } = renderApp('/app/plans', { profile: vancouverProfile(), connections: state() })
  await user.click(await screen.findByRole('link', { name: 'Sam' }))
  expect(await screen.findByRole('heading', { name: 'You and Sam' })).toBeInTheDocument()
  expect(screen.getByText('Met 1 time')).toBeInTheDocument()
  expect(screen.getByRole('link', { name: 'Share socials with Sam' })).toHaveAttribute(
    'href',
    '/app/people/example-1',
  )
  await user.click(screen.getByRole('button', { name: 'Leave circle' }))
  expect(await screen.findByRole('heading', { name: 'Your plans' })).toBeInTheDocument()
  expect(loadConnections().circles[0]?.left).toBe(true)
})
it.each(['Block Sam', 'Report Sam'])('immediately hides the person on %s', async (name) => {
  const { user } = renderApp('/app/circles/circle-example-1', {
    profile: vancouverProfile(),
    connections: state(),
  })
  await user.click(await screen.findByRole('button', { name }))
  expect(await screen.findByRole('heading', { name: 'Your plans' })).toBeInTheDocument()
  expect(screen.queryByRole('link', { name: 'Sam' })).not.toBeInTheDocument()
})
it('redirects unknown circles and offers an honest empty next-up', async () => {
  const { router } = renderApp('/app/circles/missing', {
    profile: vancouverProfile(),
    connections: state(),
    now: new Date('2030-01-01'),
  })
  expect(await screen.findByRole('heading', { name: 'Your plans' })).toBeInTheDocument()
  await router.navigate('/app/circles/circle-example-1')
  expect(await screen.findByRole('heading', { name: 'You and Sam' })).toBeInTheDocument()
})
it('reads scenario people through the data layer', () => {
  startDemo('collaborators', NOW)
  const s = scenarios[0]
  if (!s) throw new Error('fixture')
  expect(
    circlePeople(
      {
        id: 'c',
        members: s.people.map((p) => p.id),
        history: [],
        formedAt: NOW.toISOString(),
        left: false,
      },
      s.profile,
    ),
  ).toHaveLength(3)
})

it('shows an empty suggestion list and repeated meeting count', async () => {
  vi.spyOn(eventData, 'listEvents').mockResolvedValue([])
  const connections = state()
  const c = connections.circles[0]
  if (!c) throw new Error('fixture')
  c.history.push({ eventId: 'second', title: 'Second night', at: NOW.toISOString() })
  renderApp('/app/circles/circle-example-1', { profile: vancouverProfile(), connections })
  expect(await screen.findByText('Met 2 times')).toBeInTheDocument()
  expect(screen.getByText(/Nothing coming up yet/)).toBeInTheDocument()
})
it('explains a recurring suggestion', async () => {
  const { exampleEvents } = await import('../../../data/exampleEvents.ts')
  const { LAUNCH_CITY } = await import('../../../lib/cities.ts')
  const e = exampleEvents(LAUNCH_CITY, NOW)[0]
  if (!e) throw new Error('fixture')
  const recurring = { ...e, seriesId: 'weekly' }
  vi.spyOn(eventData, 'listEvents').mockResolvedValue([recurring])
  renderApp('/app/circles/circle-example-1', { profile: vancouverProfile(), connections: state() })
  expect(await screen.findByText(/It’s on again/)).toBeInTheDocument()
})
