import { useState } from 'react'
import { inviteReplyAt } from '../../../data/circles.ts'
import { MAX_OTHERS, nameOf, namesFrom, type Circle } from '../../../lib/circles/circles.ts'
import { inviteCandidates } from '../../../lib/circles/invite.ts'
import { useAppState } from '../appState.ts'
import { useClock } from '../clock.ts'

/**
 * Inviting a third person (connection-flow.md §H). Only someone the owner already keeps meeting
 * with, everyone has to say yes, and a no never says whose it was (CLAUDE.md §8.4).
 */
export function CircleInvite({ circle }: { circle: Circle }) {
  const { connections, dispatchConnections } = useAppState()
  const clock = useClock()
  const [choosing, setChoosing] = useState(false)
  const names = namesFrom(connections.connections)
  const { invite } = circle
  const done = () => {
    dispatchConnections({ type: 'invite-seen', circleId: circle.id })
  }

  if (invite?.status === 'waiting') {
    return (
      <p className="status small" role="status">
        <span className="dot dot--dusk" aria-hidden="true" />
        Invited {nameOf(names, invite.personId)} · waiting for everyone to say yes
      </p>
    )
  }
  if (invite && !invite.acknowledged) {
    return (
      <div className="stack stack--tight invite-result" role="status">
        <p>
          {invite.status === 'joined'
            ? `${nameOf(names, invite.personId)} is in. Your circle is three now.`
            : 'That invite didn’t come together. Your circle stays just as it is.'}
        </p>
        <button type="button" className="text-link" onClick={done}>
          OK
        </button>
      </div>
    )
  }
  if (circle.members.length >= MAX_OTHERS) return null

  const candidates = inviteCandidates(circle, connections.connections, connections.blocked)
  if (candidates.length === 0) {
    return (
      <p className="small a-muted">
        When you keep meeting someone else, you can invite them here to make it three.
      </p>
    )
  }

  return (
    <section className="stack stack--tight" aria-labelledby="invite-heading">
      <h2 className="subtitle" id="invite-heading">
        Make it three?
      </h2>
      <p className="small a-muted">
        Invite someone you already keep meeting with. Everyone has to say yes, and nobody sees who
        said no.
      </p>
      {choosing ? (
        <div className="stack stack--tight" role="group" aria-label="Who to invite">
          {candidates.map((c) => (
            <button
              key={c.personId}
              type="button"
              className="btn"
              onClick={() => {
                const now = clock().getTime()
                dispatchConnections({
                  type: 'invite',
                  circleId: circle.id,
                  personId: c.personId,
                  now,
                  replyAt: inviteReplyAt(circle, c.personId, now),
                })
                setChoosing(false)
              }}
            >
              Invite {c.firstName}
            </button>
          ))}
          <button
            type="button"
            className="text-link"
            onClick={() => {
              setChoosing(false)
            }}
          >
            Cancel
          </button>
        </div>
      ) : (
        <button
          type="button"
          className="btn"
          onClick={() => {
            setChoosing(true)
          }}
        >
          Invite someone
        </button>
      )}
    </section>
  )
}
