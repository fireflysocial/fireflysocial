import { parseScenario, type Scenario } from '../../lib/demo/parseScenario.ts'
import { scenarioEvents } from '../../lib/demo/events.ts'
import { readStored, writeStored, removeStored } from '../../lib/platform/index.ts'
import collaborators from './scenarios/collaborators.json'
import newcomer from './scenarios/new-in-town.json'

export const scenarios = [parseScenario(collaborators), parseScenario(newcomer)]
const KEY = 'firefly.demo.v1'
export interface DemoSession {
  scenarioId: string
  anchor: number
  offset: number
}
export function readDemo(): DemoSession | null {
  const raw = readStored(KEY)
  if (!raw || typeof raw !== 'object') return null
  const r: Record<string, unknown> = { ...raw }
  if (
    !scenarios.some((s) => s.id === r.scenarioId) ||
    typeof r.scenarioId !== 'string' ||
    typeof r.anchor !== 'number' ||
    !Number.isFinite(r.anchor) ||
    typeof r.offset !== 'number' ||
    !Number.isFinite(r.offset) ||
    r.offset < 0
  )
    return null
  return { scenarioId: r.scenarioId, anchor: r.anchor, offset: r.offset }
}
export function activeScenario() {
  const session = readDemo()
  return session ? scenarios.find((s) => s.id === session.scenarioId) : undefined
}
export function demoEvents() {
  const session = readDemo()
  const scenario = activeScenario()
  return session && scenario ? scenarioEvents(scenario, new Date(session.anchor)) : null
}
/** Capture the namespace at provider mount so pending effects cannot write across accounts. */
export function storageScope(): string {
  return readDemo() ? 'firefly.demo.' : ''
}
const listeners = new Set<() => void>()
export function watchDemo(listener: () => void) {
  listeners.add(listener)
  return () => {
    listeners.delete(listener)
  }
}
export function setDemo(session: DemoSession | null) {
  if (session) writeStored(KEY, session)
  else removeStored(KEY)
  for (const listener of listeners) listener()
}
export function startDemo(scenarioId = 'collaborators', now = new Date()) {
  for (const key of [
    'firefly.connections.v1',
    'firefly.connections.v2',
    'firefly.plans.v1',
    'firefly.circles.v1',
    'profile',
  ])
    removeStored(`firefly.demo.${key}`)
  setDemo({ scenarioId, anchor: now.getTime(), offset: 0 })
}

export function eventsForDemo(session: DemoSession, scenario: Scenario) {
  return scenarioEvents(scenario, new Date(session.anchor))
}
