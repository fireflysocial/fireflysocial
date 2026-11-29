import { describe, expect, it } from 'vitest'
import {
  circleIdFor,
  circleNames,
  circleReason,
  circleSuggestions,
  formCircles,
  leaveCircle,
  parseCircles,
  visibleCircles,
} from './circles.ts'
import type { Connection } from '../pods/connections.ts'
import { exampleEvents } from '../../data/exampleEvents.ts'
import { LAUNCH_CITY } from '../cities.ts'
import { NOW } from '../../test/fixtures.ts'
const connection: Connection = {
  personId: 'sam',
  firstName: 'Sam',
  eventId: 'first',
  eventTitle: 'Build night',
  metAt: NOW.toISOString(),
  shared: [],
}
export const sampleCircle = {
  id: 'circle-sam',
  members: ['sam'],
  formedAt: NOW.toISOString(),
  left: false,
  history: [{ eventId: 'first', title: 'Build night', at: NOW.toISOString() }],
}
describe('circles', () => {
  it('migrates connections once, respects leaving and hides blocked people', () => {
    const circles = formCircles([], [connection])
    expect(circles).toEqual([sampleCircle])
    expect(formCircles(circles, [connection])).toEqual(circles)
    expect(circleIdFor('sam')).toBe('circle-sam')
    expect(circleNames(sampleCircle, [connection])).toBe('Sam')
    expect(visibleCircles(circles, [])).toEqual(circles)
    expect(visibleCircles(circles, ['sam'])).toEqual([])
    expect(visibleCircles([{ ...sampleCircle, members: [] }], [])).toEqual([])
    expect(visibleCircles(leaveCircle(circles, 'circle-sam'), [])).toEqual([])
    expect(leaveCircle(circles, 'missing')).toEqual(circles)
    expect(formCircles(leaveCircle(circles, 'circle-sam'), [connection])[0]?.left).toBe(true)
  })
  it('rejects damaged storage and keeps valid history', () => {
    expect(parseCircles(null)).toEqual([])
    expect(parseCircles([null, 1])).toEqual([])
    for (const patch of [
      { id: 1 },
      { formedAt: null },
      { left: 'no' },
      { members: null },
      { members: [1] },
      { members: [] },
      { members: ['a', 'b', 'c'] },
      { members: ['a', 'a'] },
      { history: null },
      { history: [null] },
      { history: [{ eventId: 1 }] },
      { history: [{ eventId: 'e', title: 1 }] },
      { history: [{ eventId: 'e', title: 'x', at: 0 }] },
    ])
      expect(parseCircles([{ ...sampleCircle, ...patch }])).toEqual([])
    expect(parseCircles([sampleCircle])).toEqual([sampleCircle])
  })
  it('ranks recurrence, purpose, interest overlap and then time', () => {
    const e = exampleEvents(LAUNCH_CITY, NOW)[0]
    if (!e) throw new Error('fixture')
    const base = { ...e, startsAt: new Date(NOW.getTime() + 86400000).toISOString() }
    const events = [
      { ...base, id: 'wrong', interests: [], intents: [] },
      { ...base, id: 'purpose', intents: ['friends'] as const, interests: [] },
      { ...base, id: 'interest', intents: ['friends'] as const, interests: ['climbing'] as const },
      { ...base, id: 'recurring', seriesId: 'weekly' },
      { ...base, id: 'past', startsAt: NOW.toISOString() },
    ]
    const people = [{ interests: ['climbing'] as const, intents: ['make-friends'] as const }]
    expect(circleSuggestions(events, people, NOW).map((s) => s.event.id)).toEqual([
      'recurring',
      'interest',
      'purpose',
    ])
    expect(circleSuggestions(events, [], NOW)).toHaveLength(3)
    expect(
      circleSuggestions(
        [base, { ...base, startsAt: new Date(NOW.getTime() + 172800000).toISOString() }],
        people,
        NOW,
      ),
    ).toHaveLength(2)
    expect(circleReason(people)).toContain('friends')
  })
})
