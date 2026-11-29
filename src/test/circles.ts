import type { Connection } from '../lib/pods/connections.ts'
import type { Circle } from '../lib/circles/circles.ts'

/** Shared fixtures for the circle unit tests. */
export const AT = '2026-12-03T17:00:00.000Z'

export function connection(personId: string, firstName: string, eventId = 'first'): Connection {
  return {
    personId,
    firstName,
    eventId,
    eventTitle: 'Build night',
    metAt: AT,
    shared: [],
  }
}

export function circle(overrides: Partial<Circle> = {}): Circle {
  return {
    id: 'circle-sam',
    members: ['sam'],
    formedAt: AT,
    history: [{ eventId: 'first', title: 'Build night', at: AT }],
    plans: [],
    invite: null,
    left: false,
    ...overrides,
  }
}
