import { describe, expect, it } from 'vitest'
import { circle, connection } from '../../test/circles.ts'
import { makeEvent } from '../../test/fixtures.ts'
import { EMPTY_CONNECTIONS, type ConnectionsState } from '../pods/connections.ts'
import type { Circle } from './circles.ts'
import { hasUnread, updatesFor, type UpdateInput } from './updates.ts'

const HOUR = 60 * 60 * 1000
const DAY = 24 * HOUR
const t0 = Date.parse('2026-12-03T17:00:00.000Z')
const iso = (ms: number) => new Date(ms).toISOString()

const first = makeEvent({ id: 'first', title: 'Build night', startsAt: iso(t0 - 4 * HOUR) })
// Thursday 10 December 2026, 7 p.m. in Toronto.
const next = makeEvent({ id: 'next', title: 'Build night', startsAt: '2026-12-11T00:00:00.000Z' })
const events = [first, next]

function input(state: Partial<ConnectionsState>, now: number, suggest = true): UpdateInput {
  return {
    state: { ...EMPTY_CONNECTIONS, ...state },
    events,
    now: new Date(now),
    timing: { afterHours: 2, suggestionDays: 1 },
    locale: 'en-CA',
    suggest: () => (suggest ? next : undefined),
  }
}

const connections = [connection('sam', 'Sam'), connection('priya', 'Priya')]
const ids = (state: Partial<ConnectionsState>, now: number, suggest = true) =>
  updatesFor(input(state, now, suggest)).map((u) => u.id)

describe('the second-touch timeline', () => {
  it('asks how the event was two hours after it ends, for events the person opted in to', () => {
    const optIns = { first: { intents: [], mode: 'group' as const }, next: 'declined' as const }
    const end = Date.parse(first.endsAt)
    expect(ids({ optIns }, end + HOUR)).toEqual([])
    const [update] = updatesFor(input({ optIns }, end + 2 * HOUR))
    expect(update).toEqual({
      id: 'pod-after:first',
      at: end + 2 * HOUR,
      text: 'How was Build night? Anyone you’d like to keep meeting?',
      to: '/app/events/first/pod',
    })
    expect(ids({ optIns, left: ['first'] }, end + 2 * HOUR)).toEqual([])
  })

  it('says when a circle forms, then offers one idea a day later and one gentle nudge a week after', () => {
    const formed = circle({ formedAt: iso(t0) })
    const state = { connections, circles: [formed] }
    expect(updatesFor(input(state, t0))[0]?.text).toBe('You and Sam both want to keep meeting.')
    const idea = updatesFor(input(state, t0 + DAY))[0]
    expect(idea).toMatchObject({ id: 'idea:circle-sam', to: '/app/circles/circle-sam' })
    expect(idea?.text).toBe('Build night is on Thursday evening. Go together with Sam?')
    expect(ids(state, t0 + 7 * DAY)).not.toContain('gentle:circle-sam')
    expect(updatesFor(input(state, t0 + 8 * DAY))[0]?.text).toMatch(/^No rush/)
    expect(ids(state, t0 + 8 * DAY, false)).toEqual(['formed:circle-sam'])
  })

  it('stops nudging once the circle asks for anything', () => {
    const asked: Circle = circle({
      formedAt: iso(t0),
      plans: [
        {
          eventId: 'next',
          members: ['sam'],
          askedAt: t0 + HOUR,
          replyAt: t0 + 2 * HOUR,
          status: 'waiting',
        },
      ],
    })
    expect(ids({ connections, circles: [asked] }, t0 + 9 * DAY)).toEqual(['formed:circle-sam'])
  })

  it('passes on answers, asks whether you met up, and marks the third meeting', () => {
    const plan = (status: 'accepted' | 'declined' | 'met', eventId = 'next') => ({
      eventId,
      members: ['sam'],
      askedAt: t0,
      replyAt: t0 + HOUR,
      status,
    })
    const now = Date.parse(next.endsAt) + 3 * HOUR
    const yes = updatesFor(
      input(
        {
          connections,
          circles: [
            circle({
              formedAt: iso(t0),
              plans: [plan('accepted'), plan('met', 'gone')],
            }),
          ],
        },
        now,
      ),
    )
    expect(yes.map((u) => u.text)).toEqual([
      'Did you and Sam meet up at Build night?',
      'Sam is in for Build night on Thursday evening.',
      'You and Sam both want to keep meeting.',
    ])
    const no = updatesFor(
      input({ connections, circles: [circle({ plans: [plan('declined')] })] }, now),
    )
    expect(no[0]?.text).toBe('Sam can’t make Build night. There’s another chance soon.')
    const three = circle({
      members: ['sam', 'priya'],
      plans: [
        { ...plan('declined'), members: ['sam', 'priya'] },
        { ...plan('accepted', 'first'), members: ['sam', 'priya'] },
        plan('accepted', 'next'),
      ],
      history: [
        { eventId: 'a', title: 'a', at: iso(t0 - 3 * DAY) },
        { eventId: 'b', title: 'b', at: iso(t0 - 2 * DAY) },
        { eventId: 'next', title: 'Build night', at: next.startsAt },
      ],
    })
    const texts = updatesFor(input({ connections, circles: [three] }, now)).map((u) => u.text)
    expect(texts).toContain('Build night doesn’t work for everyone. There’s another chance soon.')
    expect(texts).toContain('Sam and Priya are in for Build night on Thursday morning.')
    expect(texts).toContain('You’ve met Sam and Priya 3 times. They’re one of your people now.')
    expect(texts).toContain('You’re in a circle with Sam and Priya now.')
    const pairThree = circle({
      history: [
        { eventId: 'x', title: 'x', at: iso(t0 - 3 * DAY) },
        { eventId: 'y', title: 'y', at: iso(t0 - 2 * DAY) },
        { eventId: 'z', title: 'z', at: iso(t0 - DAY) },
      ],
    })
    const pairTexts = updatesFor(input({ connections, circles: [pairThree] }, now)).map(
      (u) => u.text,
    )
    expect(pairTexts).toContain('You’ve met Sam 3 times. Sam’s one of your people now.')
  })

  it('says how an invite went, without saying who said no', () => {
    const invite = (status: 'waiting' | 'joined' | 'declined') => ({
      personId: 'priya',
      askedAt: t0,
      replyAt: t0 + HOUR,
      status,
      acknowledged: false,
    })
    const joined = circle({ members: ['sam', 'priya'], invite: invite('joined') })
    expect(updatesFor(input({ connections, circles: [joined] }, t0 + 2 * HOUR))[0]?.text).toBe(
      'Priya joined your circle with Sam.',
    )
    const declined = circle({ invite: invite('declined') })
    expect(updatesFor(input({ connections, circles: [declined] }, t0 + 2 * HOUR))[0]?.text).toBe(
      'That invite didn’t come together. Your circle stays just as it is.',
    )
    const waiting = circle({ invite: invite('waiting') })
    expect(ids({ connections, circles: [waiting] }, t0 + 2 * HOUR)).toEqual(['formed:circle-sam'])
  })

  it('leaves out circles with someone blocked, and knows what’s unread', () => {
    const state = { connections, circles: [circle()], blocked: ['sam'] }
    expect(ids(state, t0 + DAY)).toEqual([])
    const updates = updatesFor(input({ connections, circles: [circle()] }, t0 + DAY))
    expect(hasUnread(updates, [])).toBe(true)
    expect(
      hasUnread(
        updates,
        updates.map((u) => u.id),
      ),
    ).toBe(false)
  })
})
