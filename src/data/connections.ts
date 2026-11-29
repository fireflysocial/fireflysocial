import { readStored, removeStored, writeStored } from '../lib/platform/index.ts'
import { parseConnections, type ConnectionsState } from '../lib/pods/connections.ts'

/**
 * The person's side of pods and picks. STUB storage: on this device only, until the owner-only
 * tables (picks encrypted, with expiry) exist (CLAUDE.md §8.4, §8.9).
 */
const KEY = 'firefly.connections.v2'

export function loadConnections(scope = ''): ConnectionsState {
  return parseConnections(readStored(scope + KEY) ?? readStored(scope + 'firefly.connections.v1'))
}

export function saveConnections(state: ConnectionsState, scope = ''): boolean {
  return writeStored(scope + KEY, state)
}

export function deleteConnections(scope = ''): void {
  removeStored(scope + KEY)
  removeStored(scope + 'firefly.connections.v1')
}
