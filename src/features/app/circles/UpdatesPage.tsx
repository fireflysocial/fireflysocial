import { useEffect, useState } from 'react'
import { Link } from 'react-router'
import { ArrowIcon } from '../../../components/ArrowIcon.tsx'
import { formatEventWhen } from '../../../lib/time.ts'
import { useAppState } from '../appState.ts'
import { useUpdates } from './useUpdates.ts'

/**
 * Updates: what a notification would have said, newest first (connection-flow.md §H). Push isn't
 * part of the prototype. Opening this marks everything seen; what was new stays marked "New"
 * until the next visit.
 */
export function UpdatesPage() {
  const { connections, dispatchConnections, city } = useAppState()
  const { updates } = useUpdates()
  const [seenBefore] = useState(() => connections.seenUpdates)
  const ids = updates.map((u) => u.id).join('|')

  useEffect(() => {
    if (ids) dispatchConnections({ type: 'updates-seen', ids: ids.split('|') })
  }, [ids, dispatchConnections])

  return (
    <div className="stack">
      <Link className="text-link back" to="/app/feed">
        <ArrowIcon direction="left" />
        Feed
      </Link>
      <header className="label2">
        <span className="ctx">Only you can see this</span>
        <h1 className="title">Updates</h1>
      </header>
      {updates.length === 0 ? (
        <p className="a-muted empty-note">
          After an event, this is where you hear from the people you met, and get ideas for meeting
          again.
        </p>
      ) : (
        <ul className="a-rows">
          {updates.map((u) => (
            <li key={u.id} className="a-row stack stack--tight">
              <span className="ctx">
                {seenBefore.includes(u.id) ? '' : <span className="ctx--dusk">New · </span>}
                {formatEventWhen(new Date(u.at), city.timeZone, city.locale)}
              </span>
              <Link className="a-row__title update" to={u.to}>
                {u.text}
              </Link>
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}
