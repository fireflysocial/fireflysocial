import { Link, Navigate, useParams } from 'react-router'
import { circlePeople } from '../../../data/circles.ts'
import { sharedWithMe } from '../../../data/pods.ts'
import {
  circleNames,
  circleReason,
  circleSuggestions,
  visibleCircles,
} from '../../../lib/circles/circles.ts'
import { readyEvents, useAppState, useProfile } from '../appState.ts'
import { useClock } from '../clock.ts'
import { ExampleNote } from '../ui/ExampleNote.tsx'
import { EventWhen } from '../ui/EventWhen.tsx'

export function CirclePage() {
  const { circleId } = useParams()
  const { connections, dispatchConnections, events, city } = useAppState()
  const profile = useProfile()
  const clock = useClock()
  const circle = visibleCircles(connections.circles, connections.blocked).find(
    (c) => c.id === circleId,
  )
  if (!circle) return <Navigate to="/app/plans" replace />
  const people = circlePeople(circle, profile)
  const suggestions = circleSuggestions(readyEvents(events), people, clock())
  return (
    <div className="split split--event">
      <div className="split__main stack">
        <Link className="text-link back" to="/app/plans">
          Your circles
        </Link>
        <h1 className="title">You and {circleNames(circle, connections.connections)}</h1>
        <p className="a-muted">{circleReason(people)}</p>
        <p className="subtitle circle-count" key={circle.history.length}>
          Met {circle.history.length} {circle.history.length === 1 ? 'time' : 'times'}
        </p>
        <ExampleNote>A prototype with made-up people and events.</ExampleNote>
        <section className="stack" aria-label="Next up">
          <h2 className="subtitle">Next up</h2>
          {suggestions.length === 0 ? (
            <p className="a-muted">Nothing coming up yet. Check your feed for the next event.</p>
          ) : (
            <ul className="a-rows">
              {suggestions.map(({ event, reason, recurring }) => (
                <li className="a-row stack stack--tight" key={event.id}>
                  <EventWhen event={event} locale={city.locale} />
                  <Link className="a-row__title" to={`/app/events/${encodeURIComponent(event.id)}`}>
                    {event.title}
                  </Link>
                  <p className="small a-muted">
                    {recurring ? 'It’s on again. ' : ''}
                    {reason}
                  </p>
                </li>
              ))}
            </ul>
          )}
        </section>
        <section className="stack stack--tight" aria-label="Meeting history">
          <h2 className="subtitle">Where you met</h2>
          <ul className="a-rows">
            {circle.history.map((m) => (
              <li className="a-row" key={m.eventId}>
                {m.title}
              </li>
            ))}
          </ul>
        </section>
      </div>
      <aside className="split__aside stack" aria-label="Circle members">
        <h2 className="subtitle">Your circle</h2>
        <p className="small a-muted">Circles stay small so everyone gets to talk.</p>
        <ul className="a-rows">
          {connections.connections
            .filter((c) => circle.members.includes(c.personId))
            .map((c) => (
              <li className="a-row stack stack--tight" key={c.personId}>
                <h3 className="subtitle">{c.firstName}</h3>
                <p className="small a-muted">You met at {c.eventTitle}.</p>
                {Object.entries(sharedWithMe(c.personId)).map(([network, handle]) => (
                  <p className="small" key={network}>
                    {network}: {handle}
                  </p>
                ))}
                <Link className="text-link" to={`/app/people/${encodeURIComponent(c.personId)}`}>
                  Share socials with {c.firstName}
                </Link>
                <div className="row-actions">
                  <button
                    className="text-link"
                    type="button"
                    onClick={() => {
                      dispatchConnections({ type: 'block', personId: c.personId })
                    }}
                  >
                    Block {c.firstName}
                  </button>
                  <button
                    className="text-link"
                    type="button"
                    onClick={() => {
                      dispatchConnections({ type: 'report', personId: c.personId })
                      dispatchConnections({ type: 'block', personId: c.personId })
                    }}
                  >
                    Report {c.firstName}
                  </button>
                </div>
              </li>
            ))}
        </ul>
        <button
          className="text-link"
          type="button"
          onClick={() => {
            dispatchConnections({ type: 'leave-circle', circleId: circle.id })
          }}
        >
          Leave circle
        </button>
      </aside>
    </div>
  )
}
