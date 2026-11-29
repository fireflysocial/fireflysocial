import type { CityEvent } from '../events.ts'
import type { Circle } from './circles.ts'

/**
 * "Go together?" (connection-flow.md §H): the second touch. Asking shares one event with one
 * circle, which is the consent the going list needs before anyone else sees a plan
 * (CLAUDE.md §8.14). Nothing else about the owner's plans is ever shared.
 */
export type PlanStatus = 'waiting' | 'accepted' | 'declined' | 'met' | 'missed'

export interface TogetherPlan {
  eventId: string
  /** Who was asked: the circle's members when the owner asked. */
  members: string[]
  askedAt: number
  /** When the (scripted) answer arrives. */
  replyAt: number
  status: PlanStatus
}

export type TogetherAction =
  | { type: 'ask'; event: CityEvent; now: number; replyAt: number }
  | { type: 'reply'; eventId: string; accepted: boolean; now: number }
  | { type: 'meet'; event: CityEvent; met: boolean; now: number }

/** Retrying any step is safe: asking twice, a late reply or a second "we met" changes nothing. */
export function togetherReducer(circle: Circle, action: TogetherAction): Circle {
  if (circle.left) return circle
  switch (action.type) {
    case 'ask': {
      const startsAt = Date.parse(action.event.startsAt)
      const asked = circle.plans.some(
        (p) => p.eventId === action.event.id && p.status !== 'declined',
      )
      if (startsAt <= action.now || asked) return circle
      const plan: TogetherPlan = {
        eventId: action.event.id,
        members: [...circle.members],
        askedAt: action.now,
        replyAt: action.replyAt,
        status: 'waiting',
      }
      return {
        ...circle,
        plans: [...circle.plans.filter((p) => p.eventId !== action.event.id), plan],
      }
    }
    case 'reply':
      return {
        ...circle,
        plans: circle.plans.map((p) =>
          p.eventId === action.eventId && p.status === 'waiting' && p.replyAt <= action.now
            ? { ...p, status: action.accepted ? 'accepted' : 'declined' }
            : p,
        ),
      }
    case 'meet': {
      const { event } = action
      const plan = circle.plans.find((p) => p.eventId === event.id)
      if (plan?.status !== 'accepted' || Date.parse(event.endsAt) > action.now) return circle
      const already = circle.history.some((m) => m.eventId === event.id)
      return {
        ...circle,
        plans: circle.plans.map((p) =>
          p === plan ? { ...p, status: action.met ? 'met' : 'missed' } : p,
        ),
        history:
          action.met && !already
            ? [...circle.history, { eventId: event.id, title: event.title, at: event.startsAt }]
            : circle.history,
      }
    }
  }
}

/** The plan that's still ahead: waiting for an answer, or accepted and not yet answered after. */
export function openPlans(circle: Circle): TogetherPlan[] {
  return circle.plans.filter((p) => p.status === 'waiting' || p.status === 'accepted')
}

/** Whether a plan's event is over and still needs "did you meet up?". */
export function needsAnswer(circle: Circle, events: readonly CityEvent[], now: number): boolean {
  return circle.plans.some((p) => {
    const event = events.find((e) => e.id === p.eventId)
    return p.status === 'accepted' && event !== undefined && Date.parse(event.endsAt) <= now
  })
}

/** The latest plan that didn't happen, to say so kindly when nothing else is ahead. */
export function lastMiss(circle: Circle): TogetherPlan | undefined {
  return circle.plans
    .filter((p) => p.status === 'declined' || p.status === 'missed')
    .sort((a, b) => b.askedAt - a.askedAt)[0]
}

const STATUSES: readonly PlanStatus[] = ['waiting', 'accepted', 'declined', 'met', 'missed']
const isStatus = (v: unknown): v is PlanStatus => STATUSES.some((s) => s === v)
const isTime = (v: unknown): v is number => typeof v === 'number' && Number.isFinite(v)

export function parseTogether(raw: unknown): TogetherPlan[] {
  if (!Array.isArray(raw)) return []
  return raw.flatMap((value: unknown) => {
    if (!value || typeof value !== 'object') return []
    const r: Record<string, unknown> = { ...value }
    const members: unknown[] = Array.isArray(r.members) ? r.members : []
    if (
      typeof r.eventId !== 'string' ||
      members.length === 0 ||
      !members.every((m): m is string => typeof m === 'string') ||
      !isTime(r.askedAt) ||
      !isTime(r.replyAt) ||
      !isStatus(r.status)
    ) {
      return []
    }
    return [
      {
        eventId: r.eventId,
        members,
        askedAt: r.askedAt,
        replyAt: r.replyAt,
        status: r.status,
      },
    ]
  })
}
