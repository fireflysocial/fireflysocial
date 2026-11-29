import { parsePlans, type Plans } from '../lib/plans.ts'
import { readStored, removeStored, writeStored } from '../lib/platform/index.ts'

/**
 * Saved events, feedback and the going list. STUB storage: on this device only, until the
 * owner-only tables (with RLS and expiry) exist. The going list is sensitive (CLAUDE.md §8.14).
 */
const KEY = 'firefly.plans.v1'

export function loadPlans(scope = ''): Plans {
  return parsePlans(readStored(scope + KEY))
}

export function savePlans(plans: Plans, scope = ''): boolean {
  return writeStored(scope + KEY, plans)
}

export function deletePlans(scope = ''): void {
  removeStored(scope + KEY)
}
