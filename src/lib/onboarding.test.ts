import { describe, expect, it } from 'vitest'
import { makeProfile } from '../test/fixtures.ts'
import {
  DIMENSIONS,
  dimensionsDone,
  draftFromProfile,
  emptyDraft,
  firstIncompleteStep,
  isStepId,
  parseDraft,
  SECTIONS,
  stepAnswered,
  stepById,
  stepComplete,
  stepPosition,
  STEPS,
  stepUrl,
  toggle,
  toggleInterest,
  toggleUpTo,
  toProfile,
  type Draft,
  type StepId,
} from './onboarding.ts'

const ready: Draft = {
  ...emptyDraft(),
  adult: true,
  pledge: true,
  firstName: ' Sam ',
  interests: ['board-games', 'pottery', 'trivia'],
}

describe('onboarding steps', () => {
  it('starts with free-or-low-cost as the budget and nothing else picked', () => {
    expect(emptyDraft()).toMatchObject({
      budget: 'low',
      interests: [],
      topInterests: [],
      wishTry: '',
      newcomer: null,
    })
  })

  it('says hello, walks six dimensions of two screens each, then shows the Firefly', () => {
    expect(STEPS.map((s) => s.section)).toEqual([
      'hello',
      'hello',
      ...DIMENSIONS.flatMap((d) => [d.id, d.id]),
      'firefly',
    ])
    expect(SECTIONS).toHaveLength(8)
    expect(new Set(STEPS.map((s) => s.id)).size).toBe(STEPS.length)
  })

  it('requires a first name, 18+ and the pledge, and at least 3 interests; the rest is optional', () => {
    const draft = emptyDraft()
    expect(STEPS.filter((s) => !stepComplete(s.id, draft)).map((s) => s.id)).toEqual([
      'name',
      'pledge',
      'interests',
    ])
    expect(STEPS.filter((s) => s.required).map((s) => s.id)).toEqual([
      'name',
      'pledge',
      'interests',
    ])
    expect(stepComplete('pledge', { ...draft, adult: true })).toBe(false)
    expect(stepComplete('interests', { ...draft, interests: ['pottery', 'trivia'] })).toBe(false)
  })

  it('finds the first step still missing an answer', () => {
    expect(firstIncompleteStep(emptyDraft())).toBe('name')
    expect(firstIncompleteStep({ ...ready, firstName: ' ' })).toBe('name')
    expect(firstIncompleteStep({ ...ready, pledge: false })).toBe('pledge')
    expect(firstIncompleteStep(ready)).toBeNull()
  })

  it('knows its step ids', () => {
    expect(isStepId('wish')).toBe(true)
    expect(isStepId('access')).toBe(false)
    expect(stepById('try').section).toBe('experiences')
  })

  it('says where a step sits: its dimension, its place in it, and what comes either side', () => {
    expect(stepPosition(stepById('name'))).toMatchObject({
      number: 1,
      total: STEPS.length,
      dimension: null,
      dimensionNumber: 0,
      previous: null,
      next: 'pledge',
    })
    expect(stepPosition(stepById('planning'))).toMatchObject({
      dimension: { id: 'personality', label: 'Personality' },
      dimensionNumber: 2,
      inSection: 2,
      sectionSize: 2,
      previous: 'approach',
      next: 'saturday',
    })
    expect(stepPosition(stepById('firefly'))).toMatchObject({ dimension: null, next: null })
  })

  it('counts the dimensions behind the person', () => {
    expect(dimensionsDone(stepById('pledge'))).toBe(0)
    expect(dimensionsDone(stepById('interests'))).toBe(0)
    expect(dimensionsDone(stepById('shape'))).toBe(3)
    expect(dimensionsDone(stepById('firefly'))).toBe(6)
  })

  it('links to a step, optionally coming back to the Firefly afterwards', () => {
    expect(stepUrl('when')).toBe('/app/start/when')
    expect(stepUrl('when', true)).toBe('/app/start/when?then=firefly')
  })
})

describe('stepAnswered', () => {
  const answered: [StepId, Partial<Draft>][] = [
    ['favourites', { topInterests: ['pottery'] }],
    ['approach', { approach: 'one-good' }],
    ['planning', { planning: 'organiser' }],
    ['saturday', { saturday: 'cafe' }],
    ['groups', { groupSize: 'small' }],
    ['intents', { intents: ['friends'] }],
    ['shape', { connectionShape: 'close' }],
    ['when', { freeTimes: ['weekend-days'] }],
    ['when', { pace: 'weekly' }],
    ['where', { neighbourhoods: ['Gastown'] }],
    ['try', { tryActivities: ['climbing'] }],
    ['wish', { wishTry: 'ski' }],
    ['wish', { wishBut: 'never had time' }],
  ]

  it.each(answered)('%s counts as answered once something is picked', (id, change) => {
    expect(stepAnswered(id, ready)).toBe(false)
    expect(stepAnswered(id, { ...ready, ...change })).toBe(true)
  })

  it('ignores a wish of only spaces', () => {
    expect(stepAnswered('wish', { ...ready, wishTry: '   ' })).toBe(false)
  })

  it('treats required steps and the reveal as answered', () => {
    expect(stepAnswered('pledge', emptyDraft())).toBe(true)
    expect(stepAnswered('firefly', emptyDraft())).toBe(true)
  })
})

describe('drafts', () => {
  it('starts a change of answers from the saved profile, already pledged', () => {
    const profile = makeProfile({ intents: ['network'] })
    const draft = draftFromProfile(profile)
    expect(draft).toMatchObject({ adult: true, pledge: true, intents: ['network'] })
    expect(draft).not.toHaveProperty('cityId')
    expect(draft).not.toHaveProperty('pledgedAt')
  })

  it('reads a stored draft back, and rejects a damaged one', () => {
    expect(parseDraft(JSON.parse(JSON.stringify(ready)))).toEqual(ready)
    expect(parseDraft({ ...ready, adult: 'yes' })).toBeNull()
    expect(parseDraft({ ...ready, pledge: undefined })).toBeNull()
    expect(parseDraft({ ...ready, intents: ['romance'] })).toBeNull()
    expect(parseDraft('draft')).toBeNull()
  })
})

describe('toProfile', () => {
  it('builds a profile from a finished draft', () => {
    expect(toProfile(ready, 'vancouver', '2026-12-03T17:00:00.000Z')).toEqual({
      ...makeProfile(),
      firstName: 'Sam',
      cityId: 'vancouver',
      interests: ['board-games', 'pottery', 'trivia'],
      budget: 'low',
      pledgedAt: '2026-12-03T17:00:00.000Z',
    })
  })

  it('keeps project answers only for people who want a co-founder or collaborators', () => {
    const project: Draft = { ...ready, projectRoles: ['operations'], projectStage: 'building' }
    expect(toProfile(project, 'vancouver', 'now')).toMatchObject({
      projectRoles: [],
      projectStage: null,
    })
    expect(toProfile({ ...project, intents: ['cofounder'] }, 'vancouver', 'now')).toMatchObject({
      projectRoles: ['operations'],
      projectStage: 'building',
    })
  })

  it('keeps only favourites that are still interests, and tidies the wish', () => {
    const draft: Draft = {
      ...ready,
      topInterests: ['hiking', 'pottery'],
      wishTry: '  learn   to ski ',
      wishBut: ' ',
    }
    expect(toProfile(draft, 'vancouver', 'now')).toMatchObject({
      topInterests: ['pottery'],
      wishTry: 'learn to ski',
      wishBut: '',
    })
  })

  it('refuses an unfinished draft', () => {
    expect(() => toProfile(emptyDraft(), 'vancouver', 'now')).toThrow('not finished')
    expect(() => toProfile({ ...ready, adult: false }, 'vancouver', 'now')).toThrow('not finished')
  })
})

describe('picking', () => {
  it('adds and removes', () => {
    expect(toggle(['a'], 'b')).toEqual(['a', 'b'])
    expect(toggle(['a', 'b'], 'a')).toEqual(['b'])
  })

  it('stops adding at the limit, but always removes', () => {
    expect(toggleUpTo(['a', 'b'], 'c', 2)).toEqual(['a', 'b'])
    expect(toggleUpTo(['a', 'b'], 'a', 2)).toEqual(['b'])
    expect(toggleUpTo(['a'], 'b', 2)).toEqual(['a', 'b'])
  })

  it('drops an un-picked interest from the favourites too', () => {
    const draft: Draft = { ...ready, topInterests: ['pottery', 'trivia'] }
    expect(toggleInterest(draft, 'pottery')).toEqual({
      interests: ['board-games', 'trivia'],
      topInterests: ['trivia'],
    })
    expect(toggleInterest(draft, 'hiking').interests).toContain('hiking')
  })

  it('takes at most eight interests', () => {
    const eight: Draft = {
      ...ready,
      interests: [
        'board-games',
        'pottery',
        'trivia',
        'hiking',
        'yoga',
        'climbing',
        'drawing',
        'writing',
      ],
    }
    expect(toggleInterest(eight, 'trivia').interests).toHaveLength(7)
    expect(toggleInterest(eight, 'open-mics').interests).toHaveLength(8)
  })
})
