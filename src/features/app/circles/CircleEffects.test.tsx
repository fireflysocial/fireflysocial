import { screen } from '@testing-library/react'
import { afterEach, expect, it, vi } from 'vitest'
import * as eventData from '../../../data/events.ts'
import { EMPTY_CONNECTIONS } from '../../../lib/pods/connections.ts'
import { circle, connection } from '../../../test/circles.ts'
import { makeEvent, NOW } from '../../../test/fixtures.ts'
import { renderApp, vancouverProfile } from '../../../test/renderApp.tsx'

const HOUR = 60 * 60 * 1000

afterEach(() => {
  localStorage.clear()
  vi.restoreAllMocks()
})

it('delivers answers on their own when they’re due, without anything else happening', async () => {
  const event = makeEvent({
    id: 'next',
    title: 'Board game social',
    startsAt: new Date(NOW.getTime() + 48 * HOUR).toISOString(),
  })
  vi.spyOn(eventData, 'listEvents').mockResolvedValue([event])
  // Both answers are due a moment from now, on a clock that really moves.
  const due = NOW.getTime() + 150
  const started = Date.now()
  const clock = () => new Date(NOW.getTime() + (Date.now() - started))
  renderApp('/app/circles/circle-example-1', {
    profile: vancouverProfile(),
    clock,
    connections: {
      ...EMPTY_CONNECTIONS,
      connections: [connection('example-1', 'Sam'), connection('example-2', 'Priya')],
      circles: [
        circle({
          id: 'circle-example-1',
          members: ['example-1'],
          plans: [
            {
              eventId: 'next',
              members: ['example-1'],
              askedAt: 0,
              replyAt: due,
              status: 'waiting',
            },
          ],
          invite: {
            personId: 'example-2',
            askedAt: 0,
            replyAt: due + 50,
            status: 'waiting',
            acknowledged: false,
          },
        }),
      ],
    },
  })
  expect(await screen.findByText('Asked Sam · waiting for an answer')).toBeInTheDocument()
  expect(
    await screen.findByText(/Going with Sam\. Only your circle/, {}, { timeout: 2000 }),
  ).toBeInTheDocument()
  expect(
    await screen.findByText('Priya is in. Your circle is three now.', {}, { timeout: 2000 }),
  ).toBeInTheDocument()
})
