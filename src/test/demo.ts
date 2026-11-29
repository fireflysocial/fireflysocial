import { demoEvents, readDemo, setDemo, startDemo } from '../data/demo/session.ts'
import type { DemoEvent } from '../lib/demo/events.ts'
import type { Connection } from '../lib/pods/connections.ts'
import { NOW } from './fixtures.ts'

const HOUR = 60 * 60 * 1000

/** Starts the demo at NOW (Thursday 3 December 2026), skipped ahead `offsetHours`. */
export function startTestDemo(scenarioId = 'collaborators', offsetHours = 0): DemoEvent[] {
  localStorage.clear()
  startDemo(scenarioId, NOW)
  const session = readDemo()
  if (!session) throw new Error('the demo did not start')
  setDemo({ ...session, offset: offsetHours * HOUR })
  return demoEvents() ?? []
}

/** A mutual keep-meeting from the scenario's first event, as KeepMeeting would record it. */
export function demoConnection(
  personId: string,
  firstName: string,
  event: DemoEvent | undefined,
): Connection {
  if (!event) throw new Error('missing scenario event')
  return {
    personId,
    firstName,
    eventId: event.id,
    eventTitle: event.title,
    metAt: event.startsAt,
    shared: [],
  }
}
