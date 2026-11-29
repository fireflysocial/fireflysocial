import { cityById } from '../cities.ts'
import { isInterestId } from '../interests.ts'
import { emptyDraft, toProfile } from '../onboarding.ts'
import { checkPromptAnswer, isPrompt, isSocialNetwork } from '../pods/answers.ts'
import { isEventIntent } from '../pods/intents.ts'
import { isIntent } from '../profile.ts'

type Parser<T> = (value: unknown, field: string) => T

export function object(value: unknown, field: string): Record<string, unknown> {
  if (!value || typeof value !== 'object' || Array.isArray(value))
    throw new Error(`${field} must be an object`)
  return { ...value }
}
export const text: Parser<string> = (v, f) => {
  if (typeof v !== 'string' || !v.trim()) throw new Error(`${f} must be non-empty text`)
  return v
}
export const number: Parser<number> = (v, f) => {
  if (typeof v !== 'number' || !Number.isFinite(v) || v < 0)
    throw new Error(`${f} must be a non-negative number`)
  return v
}
export const boolean: Parser<boolean> = (v, f) => {
  if (typeof v !== 'boolean') throw new Error(`${f} must be true or false`)
  return v
}
export function choice<T>(guard: (v: unknown) => v is T): Parser<T> {
  return (v, f) => {
    if (!guard(v)) throw new Error(`${f} is not a supported option`)
    return v
  }
}
export function list<T>(parser: Parser<T>): Parser<T[]> {
  return (v, f) => {
    if (!Array.isArray(v)) throw new Error(`${f} must be a list`)
    return v.map((item: unknown, i) => parser(item, `${f}[${String(i)}]`))
  }
}
const texts = list(text)
const interests = list(choice(isInterestId))
const intents = list(choice(isIntent))
const clock: Parser<string> = (v, f) => {
  const value = text(v, f)
  if (!/^([01]\d|2[0-3]):[0-5]\d$/.test(value)) throw new Error(`${f} must be HH:mm`)
  return value
}
function unique(ids: string[], field: string) {
  if (new Set(ids).size !== ids.length) throw new Error(`${field} must have unique ids`)
}
function person(value: unknown, field: string) {
  const r = object(value, field)
  const shares = object(r.shares, `${field}.shares`)
  const parsedShares: Partial<Record<'instagram' | 'linkedin', string>> = {}
  for (const [key, value] of Object.entries(shares)) {
    const network = choice(isSocialNetwork)(key, `${field}.shares.${key}`)
    parsedShares[network] = text(value, `${field}.shares.${key}`)
  }
  const replies = object(r.acceptsGoTogether, `${field}.acceptsGoTogether`)
  const acceptsGoTogether = Object.fromEntries(
    Object.entries(replies).map(([id, v]) => [id, boolean(v, `${field}.acceptsGoTogether.${id}`)]),
  )
  const answer = text(r.answer, `${field}.answer`)
  if (!checkPromptAnswer(answer).ok)
    throw new Error(`${field}.answer must be a short answer without contact details`)
  return {
    id: text(r.id, `${field}.id`),
    firstName: text(r.firstName, `${field}.firstName`),
    intents: list(choice(isEventIntent))(r.intents, `${field}.intents`),
    interests: interests(r.interests, `${field}.interests`),
    prompt: choice(isPrompt)(r.prompt, `${field}.prompt`),
    answer,
    shares: parsedShares,
    metBack: boolean(r.metBack, `${field}.metBack`),
    keepsMeeting: boolean(r.keepsMeeting, `${field}.keepsMeeting`),
    acceptsCircleInvite: boolean(r.acceptsCircleInvite, `${field}.acceptsCircleInvite`),
    acceptsGoTogether,
    replyMinutes: number(r.replyMinutes, `${field}.replyMinutes`),
  }
}
function event(value: unknown, field: string) {
  const r = object(value, field)
  const day = number(r.day, `${field}.day`)
  if (!Number.isInteger(day)) throw new Error(`${field}.day must be a whole number`)
  return {
    id: text(r.id, `${field}.id`),
    title: text(r.title, `${field}.title`),
    day,
    time: clock(r.time, `${field}.time`),
    durationMinutes: number(r.durationMinutes, `${field}.durationMinutes`),
    venue: text(r.venue, `${field}.venue`),
    neighbourhood: text(r.neighbourhood, `${field}.neighbourhood`),
    seriesId: r.seriesId === null ? null : text(r.seriesId, `${field}.seriesId`),
    interests: interests(r.interests, `${field}.interests`),
    intents: intents(r.intents, `${field}.intents`),
  }
}

/** JSON is founder-editable; every failure points to its field, never logs its value. */
export function parseScenario(value: unknown) {
  const r = object(value, 'scenario')
  const cityId = text(r.cityId, 'cityId')
  const city = cityById(cityId)
  if (!city) throw new Error('cityId must name an available city')
  const p = object(r.profile, 'profile')
  const firstName = text(p.firstName, 'profile.firstName')
  if (firstName.length > 40) throw new Error('profile.firstName must be at most 40 characters')
  const profileInterests = interests(p.interests, 'profile.interests')
  if (new Set(profileInterests).size < 3)
    throw new Error('profile.interests must contain at least three different interests')
  const profile = toProfile(
    {
      ...emptyDraft(),
      adult: true,
      pledge: true,
      firstName,
      interests: profileInterests,
      intents: intents(p.intents, 'profile.intents'),
      approach: 'warm-up',
      planning: 'joiner',
      saturday: 'explore',
      groupSize: 'small',
      connectionShape: 'close',
      freeTimes: ['weekday-evenings', 'weekend-days'],
      pace: 'weekly',
    },
    cityId,
    '2026-01-01T00:00:00Z',
  )
  const people = list(person)(r.people, 'people')
  const events = list(event)(r.events, 'events')
  if (!events.length) throw new Error('events must contain at least one event')
  unique(
    people.map((p) => p.id),
    'people',
  )
  unique(
    events.map((e) => e.id),
    'events',
  )
  const pod = object(r.pod, 'pod')
  const eventId = text(pod.eventId, 'pod.eventId')
  if (!events.some((e) => e.id === eventId)) throw new Error('pod.eventId must name an event')
  const members = texts(pod.members, 'pod.members')
  unique(members, 'pod.members')
  if (!members.length || members.some((id) => !people.some((p) => p.id === id)))
    throw new Error('pod.members must name scenario people')
  for (const [i, p] of people.entries()) {
    for (const id of Object.keys(p.acceptsGoTogether)) {
      if (!events.some((e) => e.id === id))
        throw new Error(`people[${String(i)}].acceptsGoTogether.${id} must name an event`)
    }
  }
  const beats = object(r.beats, 'beats')
  return {
    note: text(r.note, 'note'),
    id: text(r.id, 'id'),
    title: text(r.title, 'title'),
    city,
    profile,
    people,
    events,
    pod: { eventId, members, word: text(pod.word, 'pod.word') },
    beats: {
      afterHours: number(beats.afterHours, 'beats.afterHours'),
      suggestionDays: number(beats.suggestionDays, 'beats.suggestionDays'),
    },
  }
}
export type Scenario = ReturnType<typeof parseScenario>
export type ScenarioPerson = Scenario['people'][number]
