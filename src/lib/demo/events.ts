import type { CityEvent } from '../events.ts'
import { addLocalDays, zonedToInstant } from '../time.ts'
import type { Scenario } from './parseScenario.ts'

export interface DemoEvent extends CityEvent {
  seriesId: string | null
}

/** Calendar days in the city's zone, including days that are 23 or 25 hours long. */
export function scenarioEvents(scenario: Scenario, anchor: Date): DemoEvent[] {
  const { city } = scenario
  return scenario.events.map((e) => {
    const [hour, minute] = e.time.split(':').map(Number)
    const start = zonedToInstant(
      { ...addLocalDays(anchor, e.day, city.timeZone), hour: Number(hour), minute: Number(minute) },
      city.timeZone,
    )
    return {
      ...e,
      cityId: city.id,
      startsAt: start.toISOString(),
      endsAt: new Date(start.getTime() + e.durationMinutes * 60_000).toISOString(),
      timeZone: city.timeZone,
      currency: city.currency,
      price: 0,
      registrationUrl: null,
      sourceUrl: 'https://example.com',
      newcomerFriendly: true,
      access: {},
      isExample: true,
    }
  })
}
