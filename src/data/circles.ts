import type { Circle, CirclePerson } from '../lib/circles/circles.ts'
import type { UpdateTiming } from '../lib/circles/updates.ts'
import type { Profile } from '../lib/profile.ts'
import { defaultEventIntents } from '../lib/pods/intents.ts'
import { activeScenario } from './demo/session.ts'
import { EXAMPLE_PEOPLE } from './examplePeople.ts'

/**
 * Circles' other side. STUB: until the backend exists, the other members are made-up people and
 * their answers are scripted (by the demo scenario, or "yes" for the general examples). Nothing
 * here ever reaches a real person. The real version sends the ask and enforces who sees a shared
 * plan in RLS; keep these signatures so the screens don't change.
 */

const MINUTE = 60_000
/** How long the general example people take to answer: long enough to see "waiting", short
 *  enough not to stall someone trying the app. Demo scenarios set their own times. */
export const EXAMPLE_REPLY_MS = 20_000
const DEFAULT_TIMING: UpdateTiming = { afterHours: 2, suggestionDays: 1 }

/** The owner first, then the other members, as far as the circle's reason line needs them. */
export function circlePeople(circle: Circle, profile: Profile): CirclePerson[] {
  const people = activeScenario()?.people ?? EXAMPLE_PEOPLE
  return [
    { intents: defaultEventIntents(profile.intents), interests: profile.interests },
    ...circle.members.flatMap((id) => people.filter((p) => p.id === id)),
  ]
}

/** The slowest of everyone asked decides when the answer arrives. */
function replyAt(ids: readonly string[], now: number): number {
  const scenario = activeScenario()
  const delays = ids.map((id) => {
    const person = scenario?.people.find((p) => p.id === id)
    return person ? person.replyMinutes * MINUTE : EXAMPLE_REPLY_MS
  })
  return now + Math.max(0, ...delays)
}

/** When everyone asked will have answered "Go together?". */
export function togetherReplyAt(members: readonly string[], now: number): number {
  return replyAt(members, now)
}

/** Everyone asked has to say yes. */
export function togetherAccepted(members: readonly string[], eventId: string): boolean {
  const scenario = activeScenario()
  if (!scenario) return true
  return members.every(
    (id) => scenario.people.find((p) => p.id === id)?.acceptsGoTogether[eventId] === true,
  )
}

/** The current members and the invitee all answer; the slowest decides when. */
export function inviteReplyAt(circle: Circle, personId: string, now: number): number {
  return replyAt([...circle.members, personId], now)
}

/** Everyone has to agree. The caller only ever learns yes or no, never who said no. */
export function inviteAccepted(members: readonly string[], personId: string): boolean {
  const scenario = activeScenario()
  if (!scenario) return true
  return [...members, personId].every(
    (id) => scenario.people.find((p) => p.id === id)?.acceptsCircleInvite === true,
  )
}

/** When the second-touch updates arrive. The demo scenario can tune them. */
export function updateTiming(): UpdateTiming {
  return activeScenario()?.beats ?? DEFAULT_TIMING
}
