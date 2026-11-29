import { Link } from 'react-router'
import { useUpdates } from './useUpdates.ts'

/** The way into Updates from the feed, with a quiet dot when something new has arrived. */
export function UpdatesLink() {
  const { updates, unread } = useUpdates()
  if (updates.length === 0) return null
  return (
    <Link className="text-link updates-link" to="/app/updates">
      {unread && <span className="dot dot--dusk" aria-hidden="true" />}
      Updates
      {unread && <span className="visually-hidden">, something new</span>}
    </Link>
  )
}
