import { useClock } from '../clock.ts'
import { useNavigate } from 'react-router'
import {
  eventsForDemo,
  readDemo,
  scenarios,
  setDemo,
  startDemo,
  activeScenario,
} from '../../../data/demo/session.ts'
import { formatEventWhen } from '../../../lib/time.ts'

export function DemoBar() {
  const navigate = useNavigate()
  const clock = useClock()
  const session = readDemo()
  const scenario = activeScenario()
  if (!session || !scenario) return null
  const now = clock().getTime()
  const next = eventsForDemo(session, scenario)
    .flatMap((e) => [
      Date.parse(e.startsAt) - 86400000,
      Date.parse(e.startsAt),
      Date.parse(e.endsAt) + scenario.beats.afterHours * 3600000,
    ])
    .filter((t) => t > now)
    .sort((a, b) => a - b)[0]
  return (
    <aside className="demo-bar" aria-label="Demo controls">
      <span className="small">Demo · made-up people and events</span>
      <div className="row-actions">
        {next === undefined ? (
          <span className="small">No more demo beats</span>
        ) : (
          <button
            className="text-link"
            type="button"
            onClick={() => {
              setDemo({ ...session, offset: next - session.anchor })
            }}
          >
            Next →
          </button>
        )}
        <button
          className="text-link"
          type="button"
          onClick={() => {
            startDemo(session.scenarioId)
            void navigate('/app/feed')
          }}
        >
          Reset demo
        </button>
        <label className="small">
          Scenario
          <select
            className="a-field a-field--small"
            value={session.scenarioId}
            onChange={(e) => {
              startDemo(e.target.value)
              void navigate('/app/feed')
            }}
          >
            {scenarios.map((s) => (
              <option key={s.id} value={s.id}>
                {s.title}
              </option>
            ))}
          </select>
        </label>
        <button
          className="text-link"
          type="button"
          onClick={() => {
            setDemo(null)
            void navigate('/app/welcome')
          }}
        >
          Exit demo
        </button>
      </div>
      <p className="small a-muted" role="status">
        {session.offset ? 'Skipped to ' : 'Demo time: '}
        {formatEventWhen(new Date(now), scenario.city.timeZone, scenario.city.locale)}
      </p>
    </aside>
  )
}
