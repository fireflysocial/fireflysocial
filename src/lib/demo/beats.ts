import { circleNames, namesFrom, visibleCircles } from '../circles/circles.ts'
import type { CityEvent } from '../events.ts'
import { podFormsAt, type ConnectionsState } from '../pods/connections.ts'

/**
 * The demo's "Next →": the next moment in the story worth jumping to. Only moments that follow
 * from what the person has done count (an event they opted in to, a plan, an invite), so skipping
 * never jumps past a choice they haven't made yet.
 */
export interface Beat {
  at: number
  label: string
}

export interface BeatTiming {
  afterHours: number
  suggestionDays: number
}

const HOUR = 60 * 60 * 1000
const DAY = 24 * HOUR

export function demoBeats(
  state: ConnectionsState,
  events: readonly CityEvent[],
  now: Date,
  timing: BeatTiming,
): Beat[] {
  const beats: Beat[] = []
  const byId = new Map(events.map((e) => [e.id, e]))
  const names = namesFrom(state.connections)
  for (const event of events) {
    const optIn = state.optIns[event.id]
    if (optIn === undefined || optIn === 'declined' || state.left.includes(event.id)) continue
    beats.push(
      { at: podFormsAt(event).getTime(), label: `The pod forms for ${event.title}` },
      { at: Date.parse(event.startsAt), label: `${event.title} starts` },
    )
    if (!state.picksSent.includes(event.id)) {
      beats.push({
        at: Date.parse(event.endsAt) + timing.afterHours * HOUR,
        label: `After ${event.title}`,
      })
    }
  }
  for (const circle of visibleCircles(state.circles, state.blocked)) {
    const who = circleNames(circle, names)
    if (circle.plans.length === 0) {
      beats.push({
        at: Date.parse(circle.formedAt) + timing.suggestionDays * DAY,
        label: 'A day later',
      })
    }
    for (const plan of circle.plans) {
      const event = byId.get(plan.eventId)
      if (!event) continue
      if (plan.status === 'waiting') {
        beats.push({
          at: plan.replyAt,
          label: `${who} ${circle.members.length > 1 ? 'reply' : 'replies'}`,
        })
      }
      if (plan.status === 'accepted') {
        beats.push(
          { at: Date.parse(event.startsAt), label: `${event.title} with ${who}` },
          {
            at: Date.parse(event.endsAt) + timing.afterHours * HOUR,
            label: `After ${event.title}`,
          },
        )
      }
    }
    if (circle.invite?.status === 'waiting') {
      beats.push({ at: circle.invite.replyAt, label: 'Everyone answers the invite' })
    }
  }
  return beats.filter((b) => b.at > now.getTime()).sort((a, b) => a.at - b.at)
}
