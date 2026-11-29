import { afterEach, describe, expect, it } from 'vitest'
import { circle } from '../test/circles.ts'
import { startTestDemo } from '../test/demo.ts'
import { makeProfile } from '../test/fixtures.ts'
import {
  circlePeople,
  inviteAccepted,
  inviteReplyAt,
  togetherAccepted,
  togetherReplyAt,
  updateTiming,
} from './circles.ts'

const MINUTE = 60_000

afterEach(() => {
  localStorage.clear()
})

describe('circle replies outside the demo', () => {
  it('has the general example people say yes after 20 seconds', () => {
    expect(togetherAccepted(['example-1'], 'any')).toBe(true)
    expect(inviteAccepted(['example-1'], 'example-2')).toBe(true)
    expect(togetherReplyAt(['example-1'], 0)).toBe(20_000)
    expect(togetherReplyAt([], 0)).toBe(0)
    expect(updateTiming()).toEqual({ afterHours: 2, suggestionDays: 1 })
  })

  it('describes the circle with the owner first, then the example members', () => {
    const profile = makeProfile({ intents: ['friends'], interests: ['board-games'] })
    const people = circlePeople(circle({ members: ['example-1', 'nobody'] }), profile)
    expect(people).toHaveLength(2)
    expect(people[0]).toEqual({ intents: ['make-friends'], interests: ['board-games'] })
  })
})

describe('circle replies in the demo', () => {
  it('follows the scenario: who says yes, and how long they take', () => {
    startTestDemo('collaborators')
    expect(togetherAccepted(['collab-sam'], 'collab-teardown')).toBe(true)
    expect(togetherAccepted(['collab-sam', 'collab-priya'], 'collab-teardown')).toBe(false)
    expect(togetherAccepted(['stranger'], 'collab-teardown')).toBe(false)
    expect(togetherReplyAt(['collab-sam', 'collab-priya'], 0)).toBe(45 * MINUTE)
    expect(togetherReplyAt(['stranger'], 0)).toBe(20_000)
    expect(inviteAccepted(['collab-sam'], 'collab-priya')).toBe(true)
    expect(inviteAccepted(['collab-sam'], 'collab-jordan')).toBe(false)
    expect(inviteReplyAt(circle({ members: ['collab-sam'] }), 'collab-priya', 0)).toBe(45 * MINUTE)
    expect(updateTiming()).toEqual({ afterHours: 2, suggestionDays: 1 })
  })
})
