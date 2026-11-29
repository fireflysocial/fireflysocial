import { Link, useNavigate } from 'react-router'
import {
  activeScenario,
  readDemo,
  scenarios,
  setDemo,
  startDemo,
} from '../../../data/demo/session.ts'
import { demoBeats } from '../../../lib/demo/beats.ts'
import { podFormsAt } from '../../../lib/pods/connections.ts'
import { formatEventWhen } from '../../../lib/time.ts'
import { readyEvents, useAppState } from '../appState.ts'
import { useClock } from '../clock.ts'

/**
 * The demo's controls: what it is (made up), where the story is, and "Next →" to the next moment
 * worth seeing. Options (scenario, reset, exit) stay folded away so the bar stays one line on a
 * phone.
 */
export function DemoBar() {
  const { connections, events } = useAppState()
  const navigate = useNavigate()
  const clock = useClock()
  const session = readDemo()
  const scenario = activeScenario()
  if (!session || !scenario) return null
  const now = clock()
  const list = readyEvents(events)
  const [next] = demoBeats(connections, list, now, scenario.beats)
  const podEvent = list.find((e) => e.id === scenario.pod.eventId)
  // Before the pod forms, the story starts with saying you're going to the scenario's event.
  const canStart =
    podEvent !== undefined &&
    connections.optIns[podEvent.id] === undefined &&
    podFormsAt(podEvent).getTime() > now.getTime()

  const restart = (scenarioId: string) => {
    startDemo(scenarioId)
    void navigate('/app/feed')
  }

  return (
    <aside className="demo-bar" aria-label="Demo controls">
      <div className="demo-bar__row">
        <p className="small a-muted">
          <span className="ctx ctx--dusk">Demo</span> Made-up people and events
        </p>
        <details className="demo-bar__options">
          <summary className="small">Options</summary>
          <div className="row-actions">
            <label className="small label2">
              Story
              <select
                className="a-field a-field--small"
                value={session.scenarioId}
                onChange={(e) => {
                  restart(e.target.value)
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
                restart(session.scenarioId)
              }}
            >
              Reset demo
            </button>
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
        </details>
      </div>
      <div className="demo-bar__row">
        {next ? (
          <button
            className="text-link demo-bar__next"
            type="button"
            onClick={() => {
              setDemo({ ...session, offset: next.at - session.anchor })
            }}
          >
            Next: {next.label} →
          </button>
        ) : canStart ? (
          <Link
            className="text-link demo-bar__next"
            to={`/app/events/${encodeURIComponent(podEvent.id)}`}
          >
            Start: open {podEvent.title} →
          </Link>
        ) : (
          <span className="small a-muted">Nothing to skip to. Your next step is on screen.</span>
        )}
        <p className="small a-muted" role="status">
          {session.offset ? 'Skipped to ' : 'Now: '}
          {formatEventWhen(now, scenario.city.timeZone, scenario.city.locale)}
        </p>
      </div>
    </aside>
  )
}
