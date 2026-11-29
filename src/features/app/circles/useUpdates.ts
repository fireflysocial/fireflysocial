import { circlePeople, updateTiming } from '../../../data/circles.ts'
import { circleSuggestions } from '../../../lib/circles/circles.ts'
import { hasUnread, updatesFor, type Update } from '../../../lib/circles/updates.ts'
import { readyEvents, useAppState, useProfile } from '../appState.ts'
import { useClock } from '../clock.ts'

/** The second-touch updates that have arrived, and whether any are new. */
export function useUpdates(): { updates: Update[]; unread: boolean } {
  const { connections, events, city } = useAppState()
  const profile = useProfile()
  const clock = useClock()
  const now = clock()
  const list = readyEvents(events)
  const updates = updatesFor({
    state: connections,
    events: list,
    now,
    timing: updateTiming(),
    locale: city.locale,
    suggest: (circle) =>
      circleSuggestions(list, circle, circlePeople(circle, profile), now, 1)[0]?.event,
  })
  return { updates, unread: hasUnread(updates, connections.seenUpdates) }
}
