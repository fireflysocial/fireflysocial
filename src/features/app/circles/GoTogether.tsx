import { useState } from 'react'
import { togetherReplyAt } from '../../../data/circles.ts'
import {
  circleNames,
  namesFrom,
  visibleCircles,
  type Circle,
} from '../../../lib/circles/circles.ts'
import type { CityEvent } from '../../../lib/events.ts'
import { ArrowIcon } from '../../../components/ArrowIcon.tsx'
import { useAppState } from '../appState.ts'
import { useClock } from '../clock.ts'

interface Props {
  event: CityEvent
  /** On a circle's page: ask that circle. Elsewhere: any of the owner's circles. */
  circleId?: string
  /** The screen's one highlighted action. */
  primary?: boolean
}

/**
 * "Go together?" (connection-flow.md §H). Asking shares this one event with one circle, and
 * nothing else about the owner's plans (CLAUDE.md §8.14).
 */
export function GoTogether({ event, circleId, primary = false }: Props) {
  const { connections, dispatchConnections } = useAppState()
  const clock = useClock()
  const [choosing, setChoosing] = useState(false)
  const names = namesFrom(connections.connections)
  const circles = visibleCircles(connections.circles, connections.blocked).filter(
    (c) => circleId === undefined || c.id === circleId,
  )
  if (circles.length === 0 || Date.parse(event.startsAt) <= clock().getTime()) return null

  const asked = circles.flatMap((c) => {
    const plan = c.plans.find((p) => p.eventId === event.id && p.status !== 'declined')
    return plan ? [{ circle: c, plan }] : []
  })
  if (asked.length > 0) {
    return (
      <ul className="stack stack--tight plain-list" aria-label="Going together">
        {asked.map(({ circle, plan }) => (
          <li key={circle.id} className="status small">
            <span className="dot dot--dusk" aria-hidden="true" />
            {plan.status === 'waiting'
              ? `Asked ${circleNames(circle, names)} · waiting for an answer`
              : `Going with ${circleNames(circle, names)}`}
          </li>
        ))}
      </ul>
    )
  }

  const declined = circles.some((c) =>
    c.plans.some((p) => p.eventId === event.id && p.status === 'declined'),
  )
  const ask = (circle: Circle) => {
    const now = clock().getTime()
    dispatchConnections({
      type: 'together',
      circleId: circle.id,
      action: { type: 'ask', event, now, replyAt: togetherReplyAt(circle.members, now) },
    })
    setChoosing(false)
  }
  const only = circles.length === 1 ? circles[0] : undefined

  return (
    <div className="stack stack--tight">
      {declined && (
        <p className="small a-muted">Not this one. You can ask again, or pick another night.</p>
      )}
      {choosing ? (
        <div className="stack stack--tight" role="group" aria-label="Who to ask">
          <p className="small a-muted">Only this event is shared, and only with who you ask.</p>
          {circles.map((c) => (
            <button
              className="btn"
              type="button"
              key={c.id}
              onClick={() => {
                ask(c)
              }}
            >
              <span>Ask {circleNames(c, names)}</span>
              <ArrowIcon direction="right" />
            </button>
          ))}
          <button
            className="text-link"
            type="button"
            onClick={() => {
              setChoosing(false)
            }}
          >
            Cancel
          </button>
        </div>
      ) : (
        <button
          className={primary ? 'btn btn--glow' : 'btn'}
          type="button"
          onClick={() => {
            if (only) ask(only)
            else setChoosing(true)
          }}
        >
          <span>{only ? `Go together with ${circleNames(only, names)}?` : 'Go together?'}</span>
          <ArrowIcon direction="right" />
        </button>
      )}
    </div>
  )
}
