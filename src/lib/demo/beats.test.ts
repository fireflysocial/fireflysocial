import { describe, expect, it } from 'vitest'
import { circle, connection } from '../../test/circles.ts'
import { makeEvent } from '../../test/fixtures.ts'
import { EMPTY_CONNECTIONS, type ConnectionsState } from '../pods/connections.ts'
import { demoBeats } from './beats.ts'

const HOUR = 60 * 60 * 1000
const t0 = Date.parse('2026-12-03T17:00:00.000Z')
const iso = (ms: number) => new Date(ms).toISOString()
const pod = makeEvent({ id: 'pod', title: 'Build night', startsAt: iso(t0 + 48 * HOUR) })
const next = makeEvent({ id: 'next', title: 'Hack night', startsAt: iso(t0 + 200 * HOUR) })
const timing = { afterHours: 2, suggestionDays: 1 }
const optIn = { intents: [], mode: 'group' as const }

const labels = (state: Partial<ConnectionsState>, now = t0) =>
  demoBeats({ ...EMPTY_CONNECTIONS, ...state }, [pod, next], new Date(now), timing).map(
    (b) => b.label,
  )

describe('demo beats', () => {
  it('has nothing to skip to until the person opts in somewhere', () => {
    expect(labels({})).toEqual([])
    expect(labels({ optIns: { pod: 'declined' } })).toEqual([])
    expect(labels({ optIns: { pod: optIn }, left: ['pod'] })).toEqual([])
  })

  it('walks an opted-in event: the pod forms, it starts, then after', () => {
    expect(labels({ optIns: { pod: optIn } })).toEqual([
      'The pod forms for Build night',
      'Build night starts',
      'After Build night',
    ])
    expect(labels({ optIns: { pod: optIn } }, t0 + 30 * HOUR)).toEqual([
      'Build night starts',
      'After Build night',
    ])
    expect(labels({ optIns: { pod: optIn }, picksSent: ['pod'] }, t0 + 30 * HOUR)).toEqual([
      'Build night starts',
    ])
  })

  it('follows circles: a day later, replies, the plan and the invite', () => {
    const connections = [connection('sam', 'Sam'), connection('priya', 'Priya')]
    const fresh = circle({ formedAt: iso(t0) })
    expect(labels({ connections, circles: [fresh] })).toEqual(['A day later'])
    const plan = (eventId: string, status: 'waiting' | 'accepted' | 'met') => ({
      eventId,
      members: ['sam'],
      askedAt: t0,
      replyAt: t0 + HOUR,
      status,
    })
    const busy = circle({
      plans: [plan('next', 'waiting'), plan('gone', 'waiting'), plan('pod', 'met')],
      invite: {
        personId: 'priya',
        askedAt: t0,
        replyAt: t0 + 2 * HOUR,
        status: 'waiting',
        acknowledged: false,
      },
    })
    expect(labels({ connections, circles: [busy] })).toEqual([
      'Sam replies',
      'Everyone answers the invite',
    ])
    const two = circle({ members: ['sam', 'priya'], plans: [plan('next', 'waiting')] })
    expect(labels({ connections, circles: [two] })).toEqual(['Sam and Priya reply'])
    const going = circle({ plans: [plan('next', 'accepted')] })
    expect(labels({ connections, circles: [going] })).toEqual([
      'Hack night with Sam',
      'After Hack night',
    ])
    expect(labels({ connections, circles: [going], blocked: ['sam'] })).toEqual([])
  })
})
