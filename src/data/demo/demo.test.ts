import { afterEach, expect, it, vi } from 'vitest'
import {
  activeScenario,
  demoEvents,
  readDemo,
  scenarios,
  setDemo,
  startDemo,
  storageScope,
  watchDemo,
} from './session.ts'
import { demoAccount } from './demoAccount.ts'
import { writeStored } from '../../lib/platform/index.ts'
import { makeProfile, NOW } from '../../test/fixtures.ts'
afterEach(() => {
  localStorage.clear()
})
it('validates stored sessions and scopes demo state', () => {
  expect(readDemo()).toBeNull()
  expect(activeScenario()).toBeUndefined()
  expect(demoEvents()).toBeNull()
  expect(storageScope()).toBe('')
  for (const value of [
    1,
    {},
    { scenarioId: 'unknown' },
    { scenarioId: 'collaborators', anchor: 0, offset: -1 },
    { scenarioId: 'collaborators', anchor: 'bad', offset: 0 },
    { scenarioId: 'collaborators', anchor: 0, offset: 'bad' },
  ]) {
    writeStored('firefly.demo.v1', value)
    expect(readDemo()).toBeNull()
  }
  const listener = vi.fn()
  const stop = watchDemo(listener)
  startDemo('collaborators', NOW)
  expect(activeScenario()).toEqual(scenarios[0])
  expect(demoEvents()).toHaveLength(5)
  expect(storageScope()).toBe('firefly.demo.')
  expect(listener).toHaveBeenCalledOnce()
  stop()
  setDemo(null)
  expect(listener).toHaveBeenCalledOnce()
})
it('keeps demo accounts and profile changes entirely on-device', async () => {
  const initial = makeProfile()
  const service = demoAccount(initial)
  const listener = vi.fn()
  const stop = service.watch(listener)
  expect(service.cachedProfile('demo')).toEqual(initial)
  expect(await service.loadProfile('demo')).toEqual(initial)
  expect(await service.logIn('a', 'b')).toEqual({ ok: false, reason: 'unavailable' })
  expect(await service.signUp('a', 'b')).toEqual({ ok: false, reason: 'unavailable' })
  const next = { ...initial, firstName: 'New' }
  await service.saveProfile('demo', next)
  expect(demoAccount(initial).cachedProfile('demo')).toEqual(next)
  await service.signOut()
  expect(listener).toHaveBeenLastCalledWith(null)
  stop()
  await service.deleteAccount()
})
