import type { Connection } from '../pods/connections.ts'
import type { CityEvent } from '../events.ts'
import { interestLabel, type InterestId } from '../interests.ts'
import { defaultEventIntents, type EventIntent } from '../pods/intents.ts'
import { podReason } from '../pods/podReason.ts'

export interface Meeting {
  eventId: string
  title: string
  at: string
}
export interface Circle {
  id: string
  /** Other members; the owner is always the remaining member. */
  members: string[]
  formedAt: string
  history: Meeting[]
  left: boolean
}
export const circleIdFor = (personId: string) => `circle-${personId}`

/** Old mutual connections become circles of two; an existing shared circle wins. */
export function formCircles(
  circles: readonly Circle[],
  connections: readonly Connection[],
): Circle[] {
  const result = [...circles]
  for (const c of connections) {
    if (!result.some((circle) => circle.members.includes(c.personId)))
      result.push({
        id: circleIdFor(c.personId),
        members: [c.personId],
        formedAt: c.metAt,
        history: [{ eventId: c.eventId, title: c.eventTitle, at: c.metAt }],
        left: false,
      })
  }
  return result
}
export function visibleCircles(circles: readonly Circle[], blocked: readonly string[]): Circle[] {
  return circles.filter(
    (c) => !c.left && c.members.length > 0 && !c.members.some((id) => blocked.includes(id)),
  )
}
export function leaveCircle(circles: readonly Circle[], id: string): Circle[] {
  return circles.map((c) => (c.id === id ? { ...c, left: true } : c))
}
export function circleNames(circle: Circle, connections: readonly Connection[]): string {
  return circle.members
    .flatMap((id) => connections.filter((c) => c.personId === id).map((c) => c.firstName))
    .join(' and ')
}
export interface CirclePerson {
  interests: readonly InterestId[]
  intents: readonly EventIntent[]
}
export function circleReason(people: readonly CirclePerson[]): string {
  return podReason(people)
}

/** Recurrence outranks shared purpose, then common interests, then time. No popularity signals. */
export function circleSuggestions(
  events: readonly (CityEvent & { seriesId?: string | null })[],
  people: readonly CirclePerson[],
  now: Date,
) {
  const [first] = people
  const common = first
    ? first.interests.filter((i) => people.every((p) => p.interests.includes(i)))
    : []
  return events
    .filter((e) => Date.parse(e.startsAt) > now.getTime())
    .map((event) => {
      const fit = people.every((p) =>
        defaultEventIntents(event.intents).some((i) => p.intents.includes(i)),
      )
      const shared = event.interests.filter((i) => common.includes(i))
      return {
        event,
        recurring: !!event.seriesId,
        fit,
        shared,
        reason: shared.length
          ? `Because you all enjoy ${shared.map(interestLabel).join(' and ').toLowerCase()}.`
          : 'Another chance to meet up.',
      }
    })
    .sort(
      (a, b) =>
        Number(b.recurring) - Number(a.recurring) ||
        Number(b.fit) - Number(a.fit) ||
        b.shared.length - a.shared.length ||
        Date.parse(a.event.startsAt) - Date.parse(b.event.startsAt),
    )
    .slice(0, 3)
}

/** Stored circle data is untrusted; unreadable records are dropped and old connections migrate. */
export function parseCircles(raw: unknown): Circle[] {
  if (!Array.isArray(raw)) return []
  return raw.flatMap((value: unknown) => {
    if (!value || typeof value !== 'object') return []
    const r: Record<string, unknown> = { ...value }
    if (
      typeof r.id !== 'string' ||
      typeof r.formedAt !== 'string' ||
      typeof r.left !== 'boolean' ||
      !Array.isArray(r.members) ||
      !r.members.every((v: unknown) => typeof v === 'string') ||
      r.members.length < 1 ||
      r.members.length > 2 ||
      new Set(r.members).size !== r.members.length ||
      !Array.isArray(r.history)
    )
      return []
    const history: Meeting[] = []
    const entries: unknown[] = r.history
    for (const item of entries) {
      if (!item || typeof item !== 'object') return []
      const h: Record<string, unknown> = { ...item }
      if (typeof h.eventId !== 'string' || typeof h.title !== 'string' || typeof h.at !== 'string')
        return []
      history.push({ eventId: h.eventId, title: h.title, at: h.at })
    }
    return [{ id: r.id, members: r.members, formedAt: r.formedAt, left: r.left, history }]
  })
}
