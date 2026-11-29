import type { CityEvent } from '../events.ts'
import { interestLabel, type InterestId } from '../interests.ts'
import type { Connection } from '../pods/connections.ts'
import { defaultEventIntents, type EventIntent } from '../pods/intents.ts'
import { podReason } from '../pods/podReason.ts'
import { parseInvite, type CircleInvite } from './invite.ts'
import { parseTogether, type TogetherPlan } from './plans.ts'

/**
 * Circles (connection-flow.md §H, prototype): a lasting group of 2–3 people who chose to keep
 * meeting. A pod belongs to one event; a circle outlasts events. Everything here is the owner's
 * own view, kept on their device until the backend exists.
 */

/** The owner plus at most two others: circles stay small so everyone gets to talk. */
export const MAX_OTHERS = 2
/** Meeting this many times makes a circle established (v3 §7's pod-to-circle graduation). */
export const ESTABLISHED_AT = 3

export interface Meeting {
  eventId: string
  title: string
  /** When the meeting happened (the event's start, ISO). */
  at: string
}

export interface Circle {
  id: string
  /** The other members, in the order they joined. The owner is implied. */
  members: string[]
  /** When the circle formed (ISO): when both chose to keep meeting. */
  formedAt: string
  history: Meeting[]
  plans: TogetherPlan[]
  /** At most one invite at a time. */
  invite: CircleInvite | null
  left: boolean
}

export const circleIdFor = (personId: string) => `circle-${personId}`

/**
 * Each new mutual keep-meeting becomes a circle of two, with no "create a group" step. Someone
 * already in a circle with the owner (even one the owner left) never gets a second one.
 */
export function formCircles(
  circles: readonly Circle[],
  connections: readonly Connection[],
  formedAt?: string,
): Circle[] {
  const result = [...circles]
  for (const c of connections) {
    if (result.some((circle) => circle.members.includes(c.personId))) continue
    result.push({
      id: circleIdFor(c.personId),
      members: [c.personId],
      formedAt: formedAt ?? c.metAt,
      history: [{ eventId: c.eventId, title: c.eventTitle, at: c.metAt }],
      plans: [],
      invite: null,
      left: false,
    })
  }
  return result
}

/** Circles the owner still has: not left, and with nobody they've blocked. */
export function visibleCircles(circles: readonly Circle[], blocked: readonly string[]): Circle[] {
  return circles.filter((c) => !c.left && !c.members.some((id) => blocked.includes(id)))
}

export function leaveCircle(circles: readonly Circle[], id: string): Circle[] {
  return circles.map((c) => (c.id === id ? { ...c, left: true, invite: null } : c))
}

export const isEstablished = (circle: Circle) => circle.history.length >= ESTABLISHED_AT

/** First names by person id, from the owner's connections. */
export function namesFrom(connections: readonly Connection[]): Record<string, string> {
  return Object.fromEntries(connections.map((c) => [c.personId, c.firstName]))
}

/** Someone's first name, or a neutral stand-in if they're no longer a connection. */
export function nameOf(names: Readonly<Record<string, string>>, id: string): string {
  return names[id] ?? 'your pod-mate'
}

/** "Sam", "Sam and Priya". */
export function circleNames(circle: Circle, names: Readonly<Record<string, string>>): string {
  const list = circle.members.map((id) => nameOf(names, id))
  return list.length <= 1
    ? String(list[0])
    : `${list.slice(0, -1).join(', ')} and ${String(list.at(-1))}`
}

/** "you and Sam" / "you, Sam and Priya": the owner and the circle, in one phrase. */
export function youAnd(
  members: readonly string[],
  names: Readonly<Record<string, string>>,
): string {
  const list = members.map((id) => nameOf(names, id))
  return list.length === 1
    ? `you and ${String(list[0])}`
    : `you, ${list.slice(0, -1).join(', ')} and ${String(list.at(-1))}`
}

/** "Met once" / "Met 3 times". */
export function metCountLabel(count: number): string {
  return count === 1 ? 'Met once' : `Met ${String(count)} times`
}

export interface CirclePerson {
  interests: readonly InterestId[]
  intents: readonly EventIntent[]
}

/** "You're both here to find collaborators, and you both like climbing." */
export function circleReason(people: readonly CirclePerson[]): string {
  const line = podReason(people)
  return people.length === 2
    ? line.replace('You’re all here', 'You’re both here').replace('you all like', 'you both like')
    : line
}

export interface Suggestion {
  event: CityEvent
  /** Part of a series the circle has already met at: "It's on again". */
  again: boolean
  recurring: boolean
  reason: string
}

type SeriesEvent = CityEvent & { seriesId?: string | null }

/**
 * Where the circle could meet next. Recurring events come first (the easiest second touch is
 * "same time next week"), then events that suit everyone's reason for coming, then shared
 * interests, then the soonest. Only the next night of each series, so the list offers a real
 * choice. No popularity signals, and never anything already planned.
 */
export function circleSuggestions(
  events: readonly SeriesEvent[],
  circle: Circle,
  people: readonly CirclePerson[],
  now: Date,
  limit = 3,
): Suggestion[] {
  const metSeries = new Set(
    circle.history.flatMap((m) => {
      const series = events.find((e) => e.id === m.eventId)?.seriesId
      return series ? [series] : []
    }),
  )
  const planned = new Set(circle.plans.filter((p) => p.status !== 'declined').map((p) => p.eventId))
  const met = new Set(circle.history.map((m) => m.eventId))
  const [first, ...rest] = people
  const common = first?.interests.filter((i) => rest.every((p) => p.interests.includes(i))) ?? []
  const everyone = people.length === 2 ? 'you both' : 'you all'
  return events
    .filter((e) => Date.parse(e.startsAt) > now.getTime() && !planned.has(e.id) && !met.has(e.id))
    .map((event) => {
      const suits = defaultEventIntents(event.intents)
      const fit = people.every((p) => p.intents.some((i) => suits.includes(i)))
      const shared = event.interests.filter((i) => common.includes(i))
      const recurring = Boolean(event.seriesId)
      const again = recurring && metSeries.has(String(event.seriesId))
      const reason = shared.length
        ? `Because ${everyone} like ${shared.map(interestLabel).join(' and ').toLowerCase()}.`
        : fit
          ? `It suits what ${everyone} are here for.`
          : 'Another easy chance to meet up.'
      return { event, again, recurring, fit, shared: shared.length, reason }
    })
    .sort(
      (a, b) =>
        Number(b.again) - Number(a.again) ||
        Number(b.recurring) - Number(a.recurring) ||
        Number(b.fit) - Number(a.fit) ||
        b.shared - a.shared ||
        Date.parse(a.event.startsAt) - Date.parse(b.event.startsAt),
    )
    .filter((s, i, all) => {
      const series = s.event.seriesId
      return !series || all.findIndex((o) => o.event.seriesId === series) === i
    })
    .slice(0, limit)
    .map(({ event, again, recurring, reason }) => ({ event, again, recurring, reason }))
}

/**
 * Someone joining merges their own circle of two with the owner into this one, so the owner sees
 * one circle of three, with every meeting either circle had.
 */
export function joinCircle(circles: readonly Circle[], circleId: string, personId: string) {
  const target = circles.find((c) => c.id === circleId)
  if (!target || target.members.includes(personId) || target.members.length >= MAX_OTHERS) {
    return [...circles]
  }
  const theirs = circles.find(
    (c) => c.id !== circleId && c.members.length === 1 && c.members[0] === personId,
  )
  const history = [...target.history]
  for (const m of theirs?.history ?? []) {
    if (!history.some((h) => h.eventId === m.eventId)) history.push(m)
  }
  history.sort((a, b) => Date.parse(a.at) - Date.parse(b.at))
  return circles
    .filter((c) => c !== theirs)
    .map((c) => (c === target ? { ...c, members: [...c.members, personId], history } : c))
}

const isString = (v: unknown): v is string => typeof v === 'string'

function parseMeeting(raw: unknown): Meeting | null {
  if (!raw || typeof raw !== 'object') return null
  const m: Record<string, unknown> = { ...raw }
  return isString(m.eventId) && isString(m.title) && isString(m.at)
    ? { eventId: m.eventId, title: m.title, at: m.at }
    : null
}

function parseCircle(raw: unknown): Circle | null {
  if (!raw || typeof raw !== 'object') return null
  const r: Record<string, unknown> = { ...raw }
  const members = Array.isArray(r.members) ? r.members.filter(isString) : []
  if (
    !isString(r.id) ||
    !isString(r.formedAt) ||
    typeof r.left !== 'boolean' ||
    members.length < 1 ||
    members.length > MAX_OTHERS ||
    new Set(members).size !== members.length ||
    !Array.isArray(r.history)
  ) {
    return null
  }
  const history = r.history.map(parseMeeting)
  if (history.some((m) => m === null)) return null
  return {
    id: r.id,
    members,
    formedAt: r.formedAt,
    history: history.filter((m): m is Meeting => m !== null),
    plans: parseTogether(r.plans),
    invite: parseInvite(r.invite),
    left: r.left,
  }
}

/** Stored circles are untrusted: anything unreadable is dropped rather than crashing the app. */
export function parseCircles(raw: unknown): Circle[] {
  if (!Array.isArray(raw)) return []
  return raw.map(parseCircle).filter((c): c is Circle => c !== null)
}
