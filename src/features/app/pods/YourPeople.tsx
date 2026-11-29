import { Link } from 'react-router'
import {
  circleNames,
  isEstablished,
  metCountLabel,
  namesFrom,
  visibleCircles,
} from '../../../lib/circles/circles.ts'
import { openPlans } from '../../../lib/circles/plans.ts'
import { readyEvents, useAppState } from '../appState.ts'

/** The owner's circles, with how often they've met and their next plan. Owner-only, like Plans. */
export function YourPeople() {
  const { connections, events } = useAppState()
  const circles = visibleCircles(connections.circles, connections.blocked)
  const names = namesFrom(connections.connections)
  const list = readyEvents(events)
  return (
    <section className="stack stack--tight" aria-labelledby="circles-heading">
      <h2 className="subtitle" id="circles-heading">
        Your circles
      </h2>
      {circles.length === 0 ? (
        <p className="a-muted empty-note">
          When you and someone from your pod both choose to keep meeting, you become a circle, and
          it shows up here.
        </p>
      ) : (
        <ul className="a-rows">
          {circles.map((c) => {
            const next = openPlans(c)
              .map((p) => list.find((e) => e.id === p.eventId))
              .find((e) => e !== undefined)
            return (
              <li key={c.id} className="a-row stack stack--tight">
                <span className="ctx">
                  {metCountLabel(c.history.length)}
                  {isEstablished(c) ? ' · established' : ''}
                </span>
                <Link className="a-row__title" to={`/app/circles/${encodeURIComponent(c.id)}`}>
                  {circleNames(c, names)}
                </Link>
                {next && <p className="small a-muted">Next: {next.title}</p>}
              </li>
            )
          })}
        </ul>
      )}
    </section>
  )
}
