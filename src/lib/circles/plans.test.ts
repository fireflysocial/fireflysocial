import { describe, expect, it } from 'vitest'
import { circle } from '../../test/circles.ts'
import { makeEvent, NOW } from '../../test/fixtures.ts'
import {
  lastMiss,
  needsAnswer,
  openPlans,
  parseTogether,
  togetherReducer,
  type TogetherPlan,
} from './plans.ts'

const HOUR = 60 * 60 * 1000
const now = NOW.getTime()
const event = makeEvent({ id: 'next', startsAt: new Date(now + 48 * HOUR).toISOString() })
const end = Date.parse(event.endsAt)

describe('go together', () => {
  const asked = togetherReducer(circle(), { type: 'ask', event, now, replyAt: now + 120_000 })

  it('asks the circle about one event, once', () => {
    expect(asked.plans).toEqual([
      {
        eventId: 'next',
        members: ['sam'],
        askedAt: now,
        replyAt: now + 120_000,
        status: 'waiting',
      },
    ])
    expect(togetherReducer(asked, { type: 'ask', event, now, replyAt: now })).toBe(asked)
    const past = makeEvent({ id: 'past', startsAt: new Date(now - HOUR).toISOString() })
    const c = circle()
    expect(togetherReducer(c, { type: 'ask', event: past, now, replyAt: now })).toBe(c)
  })

  it('takes the answer only once it’s due, and only once', () => {
    const early = togetherReducer(asked, { type: 'reply', eventId: 'next', accepted: true, now })
    expect(early.plans[0]?.status).toBe('waiting')
    const yes = togetherReducer(asked, {
      type: 'reply',
      eventId: 'next',
      accepted: true,
      now: now + 120_000,
    })
    expect(yes.plans[0]?.status).toBe('accepted')
    const again = togetherReducer(yes, {
      type: 'reply',
      eventId: 'next',
      accepted: false,
      now: end,
    })
    expect(again.plans[0]?.status).toBe('accepted')
    const no = togetherReducer(asked, {
      type: 'reply',
      eventId: 'next',
      accepted: false,
      now: now + 120_000,
    })
    expect(no.plans[0]?.status).toBe('declined')
    expect(openPlans(yes)).toHaveLength(1)
    expect(openPlans(no)).toHaveLength(0)
    // After a "no", asking again starts a fresh plan.
    const retry = togetherReducer(no, { type: 'ask', event, now, replyAt: now + 1 })
    expect(retry.plans).toHaveLength(1)
    expect(retry.plans[0]?.status).toBe('waiting')
  })

  it('records a meeting after the event, only once, and a miss without one', () => {
    const yes = togetherReducer(asked, {
      type: 'reply',
      eventId: 'next',
      accepted: true,
      now: now + 120_000,
    })
    const tooSoon = togetherReducer(yes, { type: 'meet', event, met: true, now })
    expect(tooSoon).toBe(yes)
    const other = {
      eventId: 'other',
      members: ['sam'],
      askedAt: 0,
      replyAt: 0,
      status: 'waiting' as const,
    }
    const both = togetherReducer(
      { ...yes, plans: [...yes.plans, other] },
      { type: 'meet', event, met: true, now: end },
    )
    expect(both.plans[1]).toBe(other)
    const met = togetherReducer(yes, { type: 'meet', event, met: true, now: end })
    expect(met.history.map((m) => m.eventId)).toEqual(['first', 'next'])
    expect(met.plans[0]?.status).toBe('met')
    expect(togetherReducer(met, { type: 'meet', event, met: true, now: end })).toBe(met)
    const missed = togetherReducer(yes, { type: 'meet', event, met: false, now: end })
    expect(missed.history).toHaveLength(1)
    expect(missed.plans[0]?.status).toBe('missed')
    const already = circle({
      history: [{ eventId: 'next', title: 'x', at: event.startsAt }],
      plans: [
        { eventId: 'next', members: ['sam'], askedAt: now, replyAt: now, status: 'accepted' },
      ],
    })
    expect(
      togetherReducer(already, { type: 'meet', event, met: true, now: end }).history,
    ).toHaveLength(1)
  })

  it('does nothing for a circle the owner left', () => {
    const left = circle({ left: true })
    expect(togetherReducer(left, { type: 'ask', event, now, replyAt: now })).toBe(left)
  })
})

describe('reading stored plans', () => {
  it('keeps readable plans and drops the rest', () => {
    const good: TogetherPlan = {
      eventId: 'e',
      members: ['a'],
      askedAt: 1,
      replyAt: 2,
      status: 'met',
    }
    expect(parseTogether([good])).toEqual([good])
    expect(parseTogether(null)).toEqual([])
    expect(
      parseTogether([
        null,
        { ...good, eventId: 1 },
        { ...good, members: [] },
        { ...good, members: 'a' },
        { ...good, members: [1] },
        { ...good, askedAt: 'x' },
        { ...good, replyAt: Number.NaN },
        { ...good, status: 'maybe' },
      ]),
    ).toEqual([])
  })
})

describe('what the circle still has to answer', () => {
  const plan = (eventId: string, status: TogetherPlan['status'], askedAt = 0): TogetherPlan => ({
    eventId,
    members: ['sam'],
    askedAt,
    replyAt: 0,
    status,
  })

  it('needs "did you meet up?" only for an accepted plan whose event is over', () => {
    const c = circle({ plans: [plan('next', 'accepted'), plan('gone', 'accepted')] })
    expect(needsAnswer(c, [event], end)).toBe(true)
    expect(needsAnswer(c, [event], now)).toBe(false)
    expect(needsAnswer(circle({ plans: [plan('next', 'met')] }), [event], end)).toBe(false)
  })

  it('finds the latest plan that didn’t happen', () => {
    const c = circle({
      plans: [plan('a', 'declined', 1), plan('b', 'missed', 3), plan('c', 'met', 5)],
    })
    expect(lastMiss(c)?.eventId).toBe('b')
    expect(lastMiss(circle())).toBeUndefined()
  })
})
