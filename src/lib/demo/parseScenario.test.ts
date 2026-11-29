import { describe, expect, it } from 'vitest'
import raw from '../../data/demo/scenarios/collaborators.json'
import other from '../../data/demo/scenarios/new-in-town.json'
import { boolean, choice, list, number, object, parseScenario, text } from './parseScenario.ts'
import { scenarioEvents } from './events.ts'

describe('editable scenarios', () => {
  it('loads both scenarios', () => {
    expect(parseScenario(raw).people).toHaveLength(3)
    expect(parseScenario(other).profile.intents).toEqual(['friends'])
  })
  it.each([null, [], 1])('rejects non-objects %j', (v) => {
    expect(() => object(v, 'field')).toThrow('field')
  })
  it('names primitive failures', () => {
    for (const v of ['', null, 1]) expect(() => text(v, 'name')).toThrow('name')
    for (const v of [-1, Infinity, '2', NaN]) expect(() => number(v, 'delay')).toThrow('delay')
    expect(() => boolean(1, 'metBack')).toThrow('metBack must be true or false')
    expect(boolean(false, 'x')).toBe(false)
    expect(() => list(text)({}, 'people')).toThrow('people')
    expect(() => choice((v): v is string => typeof v === 'string')(0, 'intent')).toThrow('intent')
  })
  it.each([
    ['cityId', 'unknown'],
    ['profile', null],
    ['events', []],
    ['people', 'bad'],
    ['note', ''],
    ['id', ''],
    ['title', ''],
    ['beats', null],
  ])('names invalid %s', (key, value) => {
    expect(() => parseScenario({ ...raw, [key]: value })).toThrow(key)
  })
  it('validates every nested primitive', () => {
    const walk = (value: unknown, path: (string | number)[]) => {
      if (Array.isArray(value)) {
        value.forEach((v: unknown, i) => {
          walk(v, [...path, i])
        })
        return
      }
      if (value && typeof value === 'object') {
        Object.entries(value).forEach(([k, v]) => {
          walk(v, [...path, k])
        })
        return
      }
      if (value === null) return
      // Rebuild immutably so nested edits affect the root.
      const alter = (v: unknown, keys: (string | number)[]): unknown => {
        const [key, ...rest] = keys
        if (key === undefined) return { invalid: true }
        if (Array.isArray(v)) return v.map((x: unknown, i) => (i === key ? alter(x, rest) : x))
        const o = object(v, 'test')
        return { ...o, [key]: alter(o[key], rest) }
      }
      expect(() => parseScenario(alter(raw, path)), path.join('.')).toThrow()
    }
    walk(raw, [])
  })
  it('checks references, uniqueness and safe text', () => {
    const p = raw.people[0]
    const e = raw.events[0]
    if (!p || !e) throw new Error('fixture')
    for (const [patch, field] of [
      [{ people: [p, p] }, 'people'],
      [{ events: [e, e] }, 'events'],
      [{ pod: { ...raw.pod, eventId: 'missing' } }, 'pod.eventId'],
      [{ pod: { ...raw.pod, members: [] } }, 'pod.members'],
      [{ pod: { ...raw.pod, members: ['missing'] } }, 'pod.members'],
      [{ pod: { ...raw.pod, members: [p.id, p.id] } }, 'pod.members'],
      [{ profile: { ...raw.profile, firstName: 'x'.repeat(41) } }, 'profile.firstName'],
      [{ profile: { ...raw.profile, interests: ['climbing'] } }, 'profile.interests'],
      [{ people: [{ ...p, answer: '@contact' }] }, 'people[0].answer'],
      [{ people: [{ ...p, shares: { email: 'no' } }] }, 'shares'],
      [
        { people: [{ ...p, acceptsGoTogether: { missing: true } }, ...raw.people.slice(1)] },
        'acceptsGoTogether',
      ],
      [{ events: [{ ...e, time: '25:00' }] }, 'time'],
      [{ events: [{ ...e, day: 1.5 }] }, 'day'],
    ] satisfies [object, string][])
      expect(() => parseScenario({ ...raw, ...patch })).toThrow(field)
  })
  it.each(['America/Vancouver', 'Australia/Sydney'])(
    'keeps local event time across DST in %s',
    (timeZone) => {
      const s = parseScenario(raw)
      s.city = { ...s.city, timeZone }
      const events = scenarioEvents(s, new Date('2026-03-06T12:00:00Z'))
      expect(events).toHaveLength(7)
      const local = new Intl.DateTimeFormat('en', {
        timeZone,
        hour: '2-digit',
        minute: '2-digit',
        hourCycle: 'h23',
      })
      // Every event starts at its own local time, on both sides of the DST change.
      for (const [i, e] of events.entries()) {
        expect(local.format(new Date(e.startsAt))).toBe(s.events[i]?.time)
      }
    },
  )
})
