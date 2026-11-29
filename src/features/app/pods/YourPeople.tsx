import { circleNames, visibleCircles } from '../../../lib/circles/circles.ts'
import { Link } from 'react-router'
import { useAppState } from '../appState.ts'

/** People you both chose to keep meeting. Owner-only, like the rest of Plans. */
export function YourPeople() {
  const { connections } = useAppState()
  const circles = visibleCircles(connections.circles, connections.blocked)
  return (
    <section className="stack stack--tight" aria-label="Your circles">
      <h2 className="subtitle">Your circles</h2>
      {circles.length === 0 ? (
        <p className="a-muted empty-note">
          When you and someone from your pod both choose to keep meeting, they show up here.
        </p>
      ) : (
        <ul className="a-rows">
          {circles.map((c) => (
            <li key={c.id} className="a-row">
              <span className="ctx">Met {c.history.length} times</span>
              <Link className="a-row__title" to={`/app/circles/${encodeURIComponent(c.id)}`}>
                {circleNames(c, connections.connections)}
              </Link>
            </li>
          ))}
        </ul>
      )}
    </section>
  )
}
