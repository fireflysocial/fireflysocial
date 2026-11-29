import { describe, expect, it } from 'vitest'
import { circle, connection } from '../../test/circles.ts'
import { inviteCandidates, inviteReducer, parseInvite } from './invite.ts'

const sam = connection('sam', 'Sam')
const priya = connection('priya', 'Priya')
const jo = connection('jo', 'Jo')
const pair = circle()
const priyas = circle({ id: 'circle-priya', members: ['priya'] })

describe('who can be invited', () => {
  it('is only the owner’s own connections who aren’t already in or blocked', () => {
    const all = [sam, priya, jo]
    expect(inviteCandidates(pair, all, []).map((c) => c.personId)).toEqual(['priya', 'jo'])
    expect(inviteCandidates(pair, all, ['jo']).map((c) => c.personId)).toEqual(['priya'])
    expect(inviteCandidates(pair, all, ['sam'])).toEqual([])
  })

  it('is nobody when the circle is full, left, or already has an invite out', () => {
    expect(inviteCandidates(circle({ members: ['sam', 'priya'] }), [jo], [])).toEqual([])
    expect(inviteCandidates(circle({ left: true }), [jo], [])).toEqual([])
    const waiting = circle({
      invite: { personId: 'jo', askedAt: 0, replyAt: 1, status: 'waiting', acknowledged: false },
    })
    expect(inviteCandidates(waiting, [priya], [])).toEqual([])
  })
})

describe('inviting', () => {
  const all = [sam, priya, jo]
  const invited = inviteReducer([pair, priyas], all, [], {
    type: 'invite',
    circleId: 'circle-sam',
    personId: 'priya',
    now: 0,
    replyAt: 100,
  })

  it('sends one invite to someone who can be invited', () => {
    expect(invited[0]?.invite).toEqual({
      personId: 'priya',
      askedAt: 0,
      replyAt: 100,
      status: 'waiting',
      acknowledged: false,
    })
    const stranger = inviteReducer([pair], all, [], {
      type: 'invite',
      circleId: 'circle-sam',
      personId: 'stranger',
      now: 0,
      replyAt: 1,
    })
    expect(stranger).toEqual([pair])
    expect(inviteReducer([pair], all, [], { type: 'invite-seen', circleId: 'missing' })).toEqual([
      pair,
    ])
  })

  it('joins when everyone agrees, folding in the invitee’s own circle', () => {
    const early = inviteReducer(invited, all, [], {
      type: 'invite-reply',
      circleId: 'circle-sam',
      everyoneAgreed: true,
      now: 50,
    })
    expect(early).toEqual(invited)
    const joined = inviteReducer(invited, all, [], {
      type: 'invite-reply',
      circleId: 'circle-sam',
      everyoneAgreed: true,
      now: 100,
    })
    expect(joined).toHaveLength(1)
    expect(joined[0]).toMatchObject({ members: ['sam', 'priya'], invite: { status: 'joined' } })
    const seen = inviteReducer(joined, all, [], { type: 'invite-seen', circleId: 'circle-sam' })
    // Seen, but kept on record so Updates can still say how it went.
    expect(seen[0]?.invite).toMatchObject({ status: 'joined', acknowledged: true })
  })

  it('says only that it didn’t come together when anyone says no, or the invitee was blocked', () => {
    const no = inviteReducer(invited, all, [], {
      type: 'invite-reply',
      circleId: 'circle-sam',
      everyoneAgreed: false,
      now: 100,
    })
    expect(no[0]?.invite?.status).toBe('declined')
    expect(no[0]?.members).toEqual(['sam'])
    const blocked = inviteReducer(invited, all, ['priya'], {
      type: 'invite-reply',
      circleId: 'circle-sam',
      everyoneAgreed: true,
      now: 100,
    })
    expect(blocked[0]?.invite?.status).toBe('declined')
  })

  it('keeps a waiting invite until it’s answered', () => {
    const seen = inviteReducer(invited, all, [], { type: 'invite-seen', circleId: 'circle-sam' })
    expect(seen).toEqual(invited)
    const reply = inviteReducer([pair], all, [], {
      type: 'invite-reply',
      circleId: 'circle-sam',
      everyoneAgreed: true,
      now: 100,
    })
    expect(reply).toEqual([pair])
  })
})

describe('reading a stored invite', () => {
  it('keeps a readable one and drops the rest', () => {
    const good = { personId: 'p', askedAt: 1, replyAt: 2, status: 'joined', acknowledged: false }
    expect(parseInvite(good)).toEqual(good)
    for (const bad of [
      null,
      'x',
      { ...good, personId: 1 },
      { ...good, askedAt: 'x' },
      { ...good, replyAt: Infinity },
      { ...good, status: 'maybe' },
    ]) {
      expect(parseInvite(bad)).toBeNull()
    }
  })
})
