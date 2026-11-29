import type { CityEvent } from '../events.ts'
import type { ConnectionsState } from '../pods/connections.ts'
import { dayPartLabel } from '../time.ts'
import {
  circleNames,
  ESTABLISHED_AT,
  youAnd,
  nameOf,
  namesFrom,
  visibleCircles,
  type Circle,
} from './circles.ts'

/**
 * The second-touch timeline (connection-flow.md §H). Push isn't part of the prototype, so these
 * are what a notification would have said, shown in Updates. They're worked out from the state
 * and the time, never stored, so they can't drift. No streaks, no teasers, no counts of anything
 * received, and at most one nudge per circle per week (CLAUDE.md §8.12).
 */
export interface Update {
  id: string
  /** When it "arrived" (ms). */
  at: number
  text: string
  to: string
}

export interface UpdateTiming {
  /** The post-event question arrives this long after the event ends. */
  afterHours: number
  /** The first "meet again?" idea arrives this long after a circle forms. */
  suggestionDays: number
}

const HOUR = 60 * 60 * 1000
const DAY = 24 * HOUR
/** The one gentle reminder comes a week after the first idea: never two nudges in a week. */
export const NUDGE_GAP_DAYS = 7

export interface UpdateInput {
  state: ConnectionsState
  events: readonly CityEvent[]
  now: Date
  timing: UpdateTiming
  locale: string
  /** The circle's best next event, for the "meet again?" idea. */
  suggest: (circle: Circle) => CityEvent | undefined
}

const circleLink = (c: Circle) => `/app/circles/${encodeURIComponent(c.id)}`

function when(event: CityEvent, locale: string): string {
  return dayPartLabel(new Date(event.startsAt), event.timeZone, locale)
}

/** Nudges stop as soon as the circle asks for anything, and never come twice in one week. */
function nudges(circle: Circle, names: string, input: UpdateInput): Update[] {
  const formed = Date.parse(circle.formedAt)
  const firstAsk = Math.min(...circle.plans.map((p) => p.askedAt))
  const result: Update[] = []
  const idea = formed + input.timing.suggestionDays * DAY
  const event = input.suggest(circle)
  if (event && idea < firstAsk) {
    result.push({
      id: `idea:${circle.id}`,
      at: idea,
      text: `${event.title} is on ${when(event, input.locale)}. Go together with ${names}?`,
      to: circleLink(circle),
    })
  }
  const gentle = idea + NUDGE_GAP_DAYS * DAY
  if (event && gentle < firstAsk) {
    result.push({
      id: `gentle:${circle.id}`,
      at: gentle,
      text: `No rush. When you’re ready, there’s an easy next step with ${names}.`,
      to: circleLink(circle),
    })
  }
  return result
}

function circleUpdates(circle: Circle, input: UpdateInput): Update[] {
  const names = circleNames(circle, namesFrom(input.state.connections))
  const plural = circle.members.length > 1
  const byId = new Map(input.events.map((e) => [e.id, e]))
  const result: Update[] = [
    {
      id: `formed:${circle.id}`,
      at: Date.parse(circle.formedAt),
      text: plural
        ? `You’re in a circle with ${names} now.`
        : `You and ${names} both want to keep meeting.`,
      to: circleLink(circle),
    },
    ...nudges(circle, names, input),
  ]
  for (const plan of circle.plans) {
    const event = byId.get(plan.eventId)
    if (!event || plan.status === 'waiting') continue
    const link = circleLink(circle)
    // Each plan is about the people who were asked, even if the circle has grown since.
    const asked = circleNames(
      { ...circle, members: plan.members },
      namesFrom(input.state.connections),
    )
    const many = plan.members.length > 1
    if (plan.status === 'declined') {
      result.push({
        id: `reply:${circle.id}:${event.id}`,
        at: plan.replyAt,
        text: many
          ? `${event.title} doesn’t work for everyone. There’s another chance soon.`
          : `${asked} can’t make ${event.title}. There’s another chance soon.`,
        to: link,
      })
      continue
    }
    result.push({
      id: `reply:${circle.id}:${event.id}`,
      at: plan.replyAt,
      text: `${asked} ${many ? 'are' : 'is'} in for ${event.title} on ${when(event, input.locale)}.`,
      to: link,
    })
    result.push({
      id: `after:${circle.id}:${event.id}`,
      at: Date.parse(event.endsAt) + input.timing.afterHours * HOUR,
      text: `Did ${youAnd(plan.members, namesFrom(input.state.connections))} meet up at ${event.title}?`,
      to: link,
    })
  }
  const { invite } = circle
  if (invite && invite.status !== 'waiting') {
    const others = circleNames(
      { ...circle, members: circle.members.filter((m) => m !== invite.personId) },
      namesFrom(input.state.connections),
    )
    const invitee = nameOf(namesFrom(input.state.connections), invite.personId)
    result.push({
      id: `invite:${circle.id}:${String(invite.askedAt)}`,
      at: invite.replyAt,
      text:
        invite.status === 'joined'
          ? `${invitee} joined your circle with ${others}.`
          : 'That invite didn’t come together. Your circle stays just as it is.',
      to: circleLink(circle),
    })
  }
  const third = circle.history[ESTABLISHED_AT - 1]
  if (third) {
    const event = byId.get(third.eventId)
    result.push({
      id: `established:${circle.id}`,
      at: event ? Date.parse(event.endsAt) : Date.parse(third.at),
      text: `You’ve met ${names} ${String(ESTABLISHED_AT)} times. ${plural ? 'They’re' : `${names}’s`} one of your people now.`,
      to: circleLink(circle),
    })
  }
  return result
}

/** Everything that has arrived by now, newest first. */
export function updatesFor(input: UpdateInput): Update[] {
  const { state, events, now, timing } = input
  const afterEvent: Update[] = events.flatMap((event) => {
    const optIn = state.optIns[event.id]
    if (optIn === undefined || optIn === 'declined' || state.left.includes(event.id)) return []
    return [
      {
        id: `pod-after:${event.id}`,
        at: Date.parse(event.endsAt) + timing.afterHours * HOUR,
        text: `How was ${event.title}? Anyone you’d like to keep meeting?`,
        to: `/app/events/${encodeURIComponent(event.id)}/pod`,
      },
    ]
  })
  const fromCircles = visibleCircles(state.circles, state.blocked).flatMap((c) =>
    circleUpdates(c, input),
  )
  return [...afterEvent, ...fromCircles]
    .filter((u) => u.at <= now.getTime())
    .sort((a, b) => b.at - a.at || a.id.localeCompare(b.id))
}

export function hasUnread(updates: readonly Update[], seen: readonly string[]): boolean {
  return updates.some((u) => !seen.includes(u.id))
}
