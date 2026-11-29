import { useEffect, useState } from 'react'
import { inviteAccepted, togetherAccepted } from '../../../data/circles.ts'
import { visibleCircles } from '../../../lib/circles/circles.ts'
import { useAppState } from '../appState.ts'
import { useClock } from '../clock.ts'

/**
 * Delivers scripted answers once they're due: "Go together?" replies and circle invites. An
 * accepted plan also marks the owner going, because asking was their own choice to go. While an
 * answer is still on its way, a timer wakes this up when it's due, so it arrives on its own.
 */
export function CircleEffects() {
  const { connections, dispatchConnections, dispatch } = useAppState()
  const clock = useClock()
  const [wake, setWake] = useState(0)
  useEffect(() => {
    const now = clock().getTime()
    const circles = visibleCircles(connections.circles, connections.blocked)
    for (const circle of circles) {
      for (const plan of circle.plans) {
        if (plan.status !== 'waiting' || plan.replyAt > now) continue
        const accepted = togetherAccepted(plan.members, plan.eventId)
        dispatchConnections({
          type: 'together',
          circleId: circle.id,
          action: { type: 'reply', eventId: plan.eventId, accepted, now },
        })
        if (accepted) dispatch({ type: 'answer-going', eventId: plan.eventId, answer: 'going' })
      }
      const { invite } = circle
      if (invite?.status === 'waiting' && invite.replyAt <= now) {
        dispatchConnections({
          type: 'invite-reply',
          circleId: circle.id,
          everyoneAgreed: inviteAccepted(circle.members, invite.personId),
          now,
        })
      }
    }
    const due = circles
      .flatMap((c) => [
        ...c.plans.filter((p) => p.status === 'waiting').map((p) => p.replyAt),
        ...(c.invite?.status === 'waiting' ? [c.invite.replyAt] : []),
      ])
      .filter((t) => t > now)
    if (due.length === 0) return
    const timer = setTimeout(
      () => {
        setWake((n) => n + 1)
      },
      Math.min(...due) - now,
    )
    return () => {
      clearTimeout(timer)
    }
  }, [connections, clock, dispatchConnections, dispatch, wake])
  return null
}
