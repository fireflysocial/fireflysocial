import { useEffect, useMemo, useState, type ReactNode } from 'react'
import { readDemo, watchDemo, activeScenario } from '../../../data/demo/session.ts'
import { demoAccount } from '../../../data/demo/demoAccount.ts'
import { AccountContext } from '../accountContext.ts'
import { ClockContext, useClock } from '../clock.ts'

export function DemoBoundary({ children }: { children: ReactNode }) {
  const [session, setSession] = useState(readDemo)
  useEffect(
    () =>
      watchDemo(() => {
        setSession(readDemo())
      }),
    [],
  )
  const scenario = activeScenario()
  const realClock = useClock()
  const account = useMemo(
    () =>
      scenario && session
        ? demoAccount({ ...scenario.profile, pledgedAt: new Date(session.anchor).toISOString() })
        : null,
    [scenario, session],
  )
  const clock = useMemo(
    () => (session ? () => new Date(session.anchor + session.offset) : realClock),
    [session, realClock],
  )
  if (!session || !account) return children
  return (
    <AccountContext value={account}>
      <ClockContext value={clock}>
        <div key={`${session.scenarioId}-${String(session.anchor)}`}>{children}</div>
      </ClockContext>
    </AccountContext>
  )
}
