import { joinCircle, MAX_OTHERS, type Circle } from './circles.ts'
import type { Connection } from '../pods/connections.ts'

/**
 * Inviting a third person (connection-flow.md §H). Only someone the owner already keeps meeting
 * with can be invited, and everyone has to agree: the people in the circle and the invitee. If
 * anyone says no, nobody learns who: the invite just "didn't come together" (CLAUDE.md §8.4).
 */
export type InviteStatus = 'waiting' | 'joined' | 'declined'

export interface CircleInvite {
  personId: string
  askedAt: number
  replyAt: number
  status: InviteStatus
  /** The owner has seen how it went; the invite stays on record for Updates. */
  acknowledged: boolean
}

/** People the owner could invite: their own connections, not blocked and not already in. */
export function inviteCandidates(
  circle: Circle,
  connections: readonly Connection[],
  blocked: readonly string[],
): Connection[] {
  if (circle.left || circle.members.length >= MAX_OTHERS) return []
  if (circle.invite?.status === 'waiting') return []
  return connections.filter(
    (c) =>
      !circle.members.includes(c.personId) &&
      !blocked.includes(c.personId) &&
      !circle.members.some((m) => blocked.includes(m)),
  )
}

export type InviteAction =
  | { type: 'invite'; circleId: string; personId: string; now: number; replyAt: number }
  | { type: 'invite-reply'; circleId: string; everyoneAgreed: boolean; now: number }
  | { type: 'invite-seen'; circleId: string }

/** Works on the whole list, because joining folds the invitee's own circle into this one. */
export function inviteReducer(
  circles: readonly Circle[],
  connections: readonly Connection[],
  blocked: readonly string[],
  action: InviteAction,
): Circle[] {
  const circle = circles.find((c) => c.id === action.circleId)
  if (!circle) return [...circles]
  const update = (next: Partial<Circle>) =>
    circles.map((c) => (c === circle ? { ...c, ...next } : c))
  switch (action.type) {
    case 'invite': {
      const ok = inviteCandidates(circle, connections, blocked).some(
        (c) => c.personId === action.personId,
      )
      if (!ok) return [...circles]
      return update({
        invite: {
          personId: action.personId,
          askedAt: action.now,
          replyAt: action.replyAt,
          status: 'waiting',
          acknowledged: false,
        },
      })
    }
    case 'invite-reply': {
      const { invite } = circle
      if (invite?.status !== 'waiting' || invite.replyAt > action.now) return [...circles]
      if (!action.everyoneAgreed || blocked.includes(invite.personId)) {
        return update({ invite: { ...invite, status: 'declined' } })
      }
      return joinCircle(
        update({ invite: { ...invite, status: 'joined' } }),
        circle.id,
        invite.personId,
      )
    }
    case 'invite-seen': {
      const { invite } = circle
      return invite && invite.status !== 'waiting'
        ? update({ invite: { ...invite, acknowledged: true } })
        : [...circles]
    }
  }
}

const STATUSES: readonly InviteStatus[] = ['waiting', 'joined', 'declined']

export function parseInvite(raw: unknown): CircleInvite | null {
  if (!raw || typeof raw !== 'object') return null
  const r: Record<string, unknown> = { ...raw }
  const time = (v: unknown): v is number => typeof v === 'number' && Number.isFinite(v)
  const status = STATUSES.find((s) => s === r.status)
  if (
    typeof r.personId !== 'string' ||
    !time(r.askedAt) ||
    !time(r.replyAt) ||
    !status ||
    typeof r.acknowledged !== 'boolean'
  ) {
    return null
  }
  return {
    personId: r.personId,
    askedAt: r.askedAt,
    replyAt: r.replyAt,
    status,
    acknowledged: r.acknowledged,
  }
}
