import { EXAMPLE_PEOPLE } from './examplePeople.ts'
import { activeScenario } from './demo/session.ts'
import type { Circle } from '../lib/circles/circles.ts'
import type { Profile } from '../lib/profile.ts'
import { defaultEventIntents } from '../lib/pods/intents.ts'

export function circlePeople(circle: Circle, profile: Profile) {
  const people = activeScenario()?.people ?? EXAMPLE_PEOPLE
  return [
    { intents: defaultEventIntents(profile.intents), interests: profile.interests },
    ...people.filter((p) => circle.members.includes(p.id)),
  ]
}
