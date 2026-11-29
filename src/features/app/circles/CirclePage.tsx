import { Link, Navigate, useParams } from 'react-router'
import { ArrowIcon } from '../../../components/ArrowIcon.tsx'
import { circlePeople } from '../../../data/circles.ts'
import { sharedWithMe } from '../../../data/pods.ts'
import {
  circleNames,
  circleReason,
  circleSuggestions,
  isEstablished,
  metCountLabel,
  namesFrom,
  visibleCircles,
} from '../../../lib/circles/circles.ts'
import { needsAnswer, openPlans } from '../../../lib/circles/plans.ts'
import { SOCIAL_NETWORKS } from '../../../lib/pods/answers.ts'
import { formatEventDate } from '../../../lib/time.ts'
import { readyEvents, useAppState, useProfile } from '../appState.ts'
import { useClock } from '../clock.ts'
import { EventWhen } from '../ui/EventWhen.tsx'
import { ExampleNote } from '../ui/ExampleNote.tsx'
import { CircleInvite } from './CircleInvite.tsx'
import { CirclePlans } from './CirclePlans.tsx'
import { GoTogether } from './GoTogether.tsx'

/**
 * A circle (connection-flow.md §H): who's in it and why, how many times you've met, and the one
 * next thing to do, which is almost always picking the next event to go to together.
 */
export function CirclePage() {
  const { circleId } = useParams()
  const { connections, dispatchConnections, events, city } = useAppState()
  const profile = useProfile()
  const clock = useClock()
  const now = clock()
  const circle = visibleCircles(connections.circles, connections.blocked).find(
    (c) => c.id === circleId,
  )
  if (!circle) return <Navigate to="/app/plans" replace />

  const names = namesFrom(connections.connections)
  const who = circleNames(circle, names)
  const people = circlePeople(circle, profile)
  const list = readyEvents(events)
  const suggestions = circleSuggestions(list, circle, people, now)
  // One highlighted action per screen: answering "did you meet up?" wins, then asking.
  const askIsPrimary = openPlans(circle).length === 0 && !needsAnswer(circle, list, now.getTime())
  const members = connections.connections.filter((c) => circle.members.includes(c.personId))

  return (
    <div className="split split--event">
      <div className="split__main stack">
        <Link className="text-link back" to="/app/plans">
          <ArrowIcon direction="left" />
          Your circles
        </Link>
        <header className="stack stack--tight">
          <span className="ctx">Your circle</span>
          <h1 className="title">You and {who}</h1>
          <p className="a-muted">{circleReason(people)}</p>
          <p className="circle-count subtitle" key={circle.history.length}>
            {metCountLabel(circle.history.length)}
          </p>
          {isEstablished(circle) && (
            <p className="established">
              You’ve met {circle.history.length} times. This is a circle that lasts: {who}{' '}
              {circle.members.length > 1 ? 'are' : 'is'} part of your weeks now.
            </p>
          )}
        </header>

        <CirclePlans circle={circle} />

        <section className="stack stack--tight" aria-labelledby="next-heading">
          <h2 className="subtitle" id="next-heading">
            Meet again
          </h2>
          {suggestions.length === 0 ? (
            <p className="a-muted empty-note">
              Nothing that fits you {circle.members.length > 1 ? 'all' : 'both'} right now. New
              events show up in your feed every week.
            </p>
          ) : (
            <ul className="a-rows">
              {suggestions.map(({ event, reason, again, recurring }, i) => (
                <li className="a-row stack stack--tight" key={event.id}>
                  <EventWhen event={event} locale={city.locale} />
                  <Link className="a-row__title" to={`/app/events/${encodeURIComponent(event.id)}`}>
                    {event.title}
                  </Link>
                  <p className="small a-muted">
                    {again
                      ? 'It’s on again, where you met. '
                      : recurring
                        ? 'It happens every week. '
                        : ''}
                    {reason}
                  </p>
                  <GoTogether
                    event={event}
                    circleId={circle.id}
                    primary={askIsPrimary && i === 0}
                  />
                </li>
              ))}
            </ul>
          )}
        </section>

        <CircleInvite circle={circle} />

        <section className="stack stack--tight" aria-labelledby="history-heading">
          <h2 className="subtitle" id="history-heading">
            Where you’ve met
          </h2>
          <ul className="a-rows">
            {circle.history.map((m) => (
              <li className="a-row" key={m.eventId}>
                <span className="ctx">
                  {formatEventDate(new Date(m.at), city.timeZone, city.locale)}
                </span>
                <span>{m.title}</span>
              </li>
            ))}
          </ul>
        </section>
        <ExampleNote>A prototype with made-up people and events.</ExampleNote>
      </div>

      <aside className="split__aside stack" aria-labelledby="members-heading">
        <h2 className="subtitle" id="members-heading">
          In this circle
        </h2>
        <p className="small a-muted">Circles stay small, up to three, so everyone gets to talk.</p>
        <ul className="a-rows">
          {members.map((c) => {
            const theirs = sharedWithMe(c.personId)
            return (
              <li className="a-row stack stack--tight" key={c.personId}>
                <h3 className="subtitle">{c.firstName}</h3>
                <p className="small a-muted">You first met at {c.eventTitle}.</p>
                {SOCIAL_NETWORKS.filter((n) => theirs[n.id] !== undefined).map((n) => (
                  <p className="small" key={n.id}>
                    {n.label}: {theirs[n.id]}
                  </p>
                ))}
                <Link className="text-link" to={`/app/people/${encodeURIComponent(c.personId)}`}>
                  Share a way to stay in touch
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
            )
          })}
        </ul>
        <button
          className="text-link"
          type="button"
          onClick={() => {
            dispatchConnections({ type: 'leave-circle', circleId: circle.id })
          }}
        >
          Leave this circle
        </button>
      </aside>
    </div>
  )
}
