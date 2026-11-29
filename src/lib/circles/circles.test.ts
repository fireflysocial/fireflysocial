import { describe, expect, it } from 'vitest'
import { AT, circle, connection } from '../../test/circles.ts'
import { makeEvent, NOW } from '../../test/fixtures.ts'
import {
  circleIdFor,
  circleNames,
  circleReason,
  circleSuggestions,
  formCircles,
  isEstablished,
  joinCircle,
  leaveCircle,
  metCountLabel,
  nameOf,
  namesFrom,
  parseCircles,
  visibleCircles,
} from './circles.ts'

const HOUR = 60 * 60 * 1000
const later = (hours: number) => new Date(NOW.getTime() + hours * HOUR).toISOString()

describe('forming circles', () => {
  it('turns a mutual keep-meeting into a circle of two, once', () => {
    const formed = formCircles([], [connection('sam', 'Sam')], '2026-12-04T00:00:00.000Z')
    expect(formed).toEqual([circle({ formedAt: '2026-12-04T00:00:00.000Z' })])
    expect(formCircles(formed, [connection('sam', 'Sam')])).toEqual(formed)
    expect(formCircles([], [connection('sam', 'Sam')])[0]?.formedAt).toBe(AT)
    expect(circleIdFor('sam')).toBe('circle-sam')
  })

  it('never makes a second circle with someone, even after leaving one', () => {
    const left = leaveCircle(
      [
        circle({
          invite: { personId: 'x', askedAt: 0, replyAt: 0, status: 'waiting', acknowledged: false },
        }),
      ],
      'circle-sam',
    )
    expect(left[0]).toMatchObject({ left: true, invite: null })
    expect(formCircles(left, [connection('sam', 'Sam')])).toHaveLength(1)
    expect(leaveCircle(left, 'other')).toEqual(left)
  })

  it('hides circles that were left or include someone blocked', () => {
    const circles = [circle(), circle({ id: 'b', members: ['priya'], left: true })]
    expect(visibleCircles(circles, [])).toEqual([circles[0]])
    expect(visibleCircles(circles, ['sam'])).toEqual([])
  })
})

describe('naming and counting', () => {
  const names = namesFrom([connection('sam', 'Sam'), connection('priya', 'Priya')])

  it('names the other members', () => {
    expect(circleNames(circle(), names)).toBe('Sam')
    expect(circleNames(circle({ members: ['sam', 'priya'] }), names)).toBe('Sam and Priya')
    expect(nameOf(names, 'gone')).toBe('your pod-mate')
  })

  it('counts meetings and knows when a circle is established', () => {
    expect(metCountLabel(1)).toBe('Met once')
    expect(metCountLabel(3)).toBe('Met 3 times')
    const three = circle({
      history: ['a', 'b', 'c'].map((eventId) => ({ eventId, title: eventId, at: AT })),
    })
    expect(isEstablished(three)).toBe(true)
    expect(isEstablished(circle())).toBe(false)
  })

  it('says why the circle is together, for two or three people', () => {
    const sam = { intents: ['find-collaborators' as const], interests: ['climbing' as const] }
    expect(circleReason([sam, sam])).toBe(
      'You’re both here to find collaborators, and you both like climbing.',
    )
    expect(circleReason([sam, sam, sam])).toBe(
      'You’re all here to find collaborators, and you all like climbing.',
    )
  })
})

describe('suggestions', () => {
  const people = [
    {
      intents: ['find-collaborators' as const],
      interests: ['climbing' as const, 'hackathons' as const],
    },
    { intents: ['find-collaborators' as const], interests: ['climbing' as const] },
  ]
  const met = { ...makeEvent({ id: 'met', startsAt: later(-48) }), seriesId: 'weekly' }

  it('puts the series you met at first, then any recurring event, then fit, then interests', () => {
    const events = [
      makeEvent({ id: 'soon', startsAt: later(2) }),
      makeEvent({ id: 'fits', startsAt: later(3), intents: ['collaborators'] }),
      makeEvent({
        id: 'shared',
        startsAt: later(4),
        intents: ['collaborators'],
        interests: ['climbing'],
      }),
      { ...makeEvent({ id: 'weekly-other', startsAt: later(5) }), seriesId: 'other' },
      { ...makeEvent({ id: 'weekly-again', startsAt: later(6) }), seriesId: 'weekly' },
      // A later night of the same series never takes a second slot.
      { ...makeEvent({ id: 'weekly-again-2', startsAt: later(7) }), seriesId: 'weekly' },
      met,
    ]
    const c = circle({ history: [{ eventId: 'met', title: 'Met', at: AT }] })
    const result = circleSuggestions(events, c, people, NOW, 5)
    expect(result.map((s) => s.event.id)).toEqual([
      'weekly-again',
      'weekly-other',
      'shared',
      'fits',
      'soon',
    ])
    expect(result[0]).toMatchObject({ again: true, recurring: true })
    expect(result[1]).toMatchObject({ again: false, recurring: true })
    expect(result[2]?.reason).toBe('Because you both like climbing.')
    expect(result[3]?.reason).toBe('It suits what you both are here for.')
    expect(result[4]?.reason).toBe('Another easy chance to meet up.')
    expect(circleSuggestions(events, c, [...people, ...people.slice(1)], NOW, 5)[2]?.reason).toBe(
      'Because you all like climbing.',
    )
  })

  it('leaves out past events, planned events and nights already met at', () => {
    const events = [
      makeEvent({ id: 'past', startsAt: later(-1) }),
      makeEvent({ id: 'planned', startsAt: later(2) }),
      makeEvent({ id: 'declined', startsAt: later(3) }),
      makeEvent({ id: 'first', startsAt: later(4) }),
    ]
    const plan = (eventId: string, status: 'accepted' | 'declined') => ({
      eventId,
      members: ['sam'],
      askedAt: 0,
      replyAt: 0,
      status,
    })
    const c = circle({ plans: [plan('planned', 'accepted'), plan('declined', 'declined')] })
    expect(circleSuggestions(events, c, people, NOW).map((s) => s.event.id)).toEqual(['declined'])
    expect(circleSuggestions(events, c, [], NOW)).toHaveLength(1)
    const twins = [
      makeEvent({ id: 'later', startsAt: later(9) }),
      makeEvent({ id: 'sooner', startsAt: later(8) }),
    ]
    expect(circleSuggestions(twins, circle(), people, NOW).map((x) => x.event.id)).toEqual([
      'sooner',
      'later',
    ])
  })
})

describe('joining', () => {
  const pair = circle()
  const priyas = circle({
    id: 'circle-priya',
    members: ['priya'],
    history: [
      { eventId: 'first', title: 'Build night', at: AT },
      { eventId: 'earlier', title: 'Earlier', at: '2026-11-01T00:00:00.000Z' },
    ],
  })

  it('folds the invitee’s own circle into this one, with every meeting', () => {
    const joined = joinCircle([pair, priyas], 'circle-sam', 'priya')
    expect(joined).toHaveLength(1)
    expect(joined[0]?.members).toEqual(['sam', 'priya'])
    expect(joined[0]?.history.map((m) => m.eventId)).toEqual(['earlier', 'first'])
  })

  it('works when the invitee has no circle of their own, and refuses impossible joins', () => {
    const other = circle({ id: 'circle-dev', members: ['dev'] })
    const withOther = joinCircle([pair, other], 'circle-sam', 'jo')
    expect(withOther[0]?.members).toEqual(['sam', 'jo'])
    expect(withOther[1]).toBe(other)
    expect(joinCircle([pair], 'missing', 'jo')).toEqual([pair])
    expect(joinCircle([pair], 'circle-sam', 'sam')).toEqual([pair])
    const full = circle({ members: ['sam', 'priya'] })
    expect(joinCircle([full], 'circle-sam', 'jo')).toEqual([full])
  })
})

describe('reading stored circles', () => {
  it('keeps readable circles and drops the rest', () => {
    const good = circle({
      plans: [{ eventId: 'e', members: ['sam'], askedAt: 1, replyAt: 2, status: 'waiting' }],
      invite: { personId: 'priya', askedAt: 1, replyAt: 2, status: 'waiting', acknowledged: false },
    })
    expect(parseCircles([good])).toEqual([good])
    expect(parseCircles('nope')).toEqual([])
    const broken = [
      null,
      'circle',
      { ...good, id: 1 },
      { ...good, formedAt: null },
      { ...good, left: 'no' },
      { ...good, members: [] },
      { ...good, members: 'sam' },
      { ...good, members: ['a', 'b', 'c'] },
      { ...good, members: ['a', 'a'] },
      { ...good, history: 'x' },
      { ...good, history: [null] },
      { ...good, history: [{ eventId: 'e', title: 't' }] },
    ]
    expect(parseCircles(broken)).toEqual([])
  })
})
