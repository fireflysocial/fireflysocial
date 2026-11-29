import { Link } from 'react-router'
import { circleNames, namesFrom, youAnd, type Circle } from '../../../lib/circles/circles.ts'
import { lastMiss, openPlans } from '../../../lib/circles/plans.ts'
import { readyEvents, useAppState } from '../appState.ts'
import { useClock } from '../clock.ts'
import { EventWhen } from '../ui/EventWhen.tsx'

/** The circle's next plan: waiting for an answer, going together, then "did you meet up?". */
export function CirclePlans({ circle }: { circle: Circle }) {
  const { events, connections, dispatchConnections, city } = useAppState()
  const clock = useClock()
  const now = clock().getTime()
  const list = readyEvents(events)
  const names = namesFrom(connections.connections)
  const open = openPlans(circle).flatMap((plan) => {
    const event = list.find((e) => e.id === plan.eventId)
    return event ? [{ plan, event }] : []
  })
  const miss = lastMiss(circle)

  if (open.length === 0) {
    if (!miss) return null
    const event = list.find((e) => e.id === miss.eventId)
    return (
      <p className="small a-muted" role="status">
        {miss.status === 'missed'
          ? 'You missed each other last time. It happens: pick another night below.'
          : `${event?.title ?? 'That one'} didn’t work out. There’s another chance below.`}
      </p>
    )
  }

  return (
    <section className="stack stack--tight plan" aria-labelledby="plan-heading">
      <h2 className="subtitle" id="plan-heading">
        Next plan
      </h2>
      {open.map(({ plan, event }) => {
        const over = Date.parse(event.endsAt) <= now
        const who = circleNames({ ...circle, members: plan.members }, names)
        return (
          <div className="stack stack--tight" key={plan.eventId}>
            <EventWhen event={event} locale={city.locale} />
            <Link className="a-row__title" to={`/app/events/${encodeURIComponent(event.id)}`}>
              {event.title}
            </Link>
            {plan.status === 'waiting' ? (
              <p className="status small" role="status">
                <span className="dot dot--dusk" aria-hidden="true" />
                Asked {who} · waiting for an answer
              </p>
            ) : over ? (
              <div className="stack stack--tight">
                <h3 className="subtitle">
                  Did {youAnd(plan.members, names)} meet up at {event.title}?
                </h3>
                <div className="stack stack--tight">
                  <button
                    type="button"
                    className="btn btn--glow"
                    onClick={() => {
                      dispatchConnections({
                        type: 'together',
                        circleId: circle.id,
                        action: { type: 'meet', event, met: true, now: clock().getTime() },
                      })
                    }}
                  >
                    Yes, we met
                  </button>
                  <button
                    type="button"
                    className="text-link"
                    onClick={() => {
                      dispatchConnections({
                        type: 'together',
                        circleId: circle.id,
                        action: { type: 'meet', event, met: false, now: clock().getTime() },
                      })
                    }}
                  >
                    We missed each other
                  </button>
                </div>
              </div>
            ) : (
              <p className="status small" role="status">
                <span className="dot" aria-hidden="true" />
                Going with {who}. Only your circle can see this plan.
              </p>
            )}
          </div>
        )
      })}
    </section>
  )
}
