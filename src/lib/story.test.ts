import { describe, expect, it } from 'vitest'
import { TEST_CITY } from '../test/fixtures.ts'
import { emptyDraft, STEPS, type Draft } from './onboarding.ts'
import {
  budgetPhrase,
  hasAnswer,
  listPhrase,
  sentenceFor,
  sentenceText,
  sparks,
  story,
  storySentence,
  storySoFar,
} from './story.ts'

const blank: Draft = {
  ...emptyDraft(),
  firstName: 'Sam',
  interests: ['board-games', 'pottery', 'trivia'],
}

const full: Draft = {
  ...blank,
  adult: true,
  pledge: true,
  topInterests: ['pottery'],
  approach: 'one-good',
  planning: 'planner',
  saturday: 'cafe',
  groupSize: 'small',
  intents: ['friends', 'collaborators'],
  connectionShape: 'community',
  freeTimes: ['weekday-evenings', 'weekend-days'],
  pace: 'weekly',
  neighbourhoods: ['Harbour'],
  budget: 'free',
  tryActivities: ['climbing'],
  wishTry: 'learn to ski',
  wishBut: 'nobody I know skis',
}

const read = (step: Parameters<typeof sentenceFor>[0], draft: Draft) =>
  sentenceText(sentenceFor(step, draft, TEST_CITY))

describe('listPhrase', () => {
  it('joins like a person would', () => {
    expect(listPhrase([])).toBe('')
    expect(listPhrase(['a'])).toBe('a')
    expect(listPhrase(['a', 'b'])).toBe('a and b')
    expect(listPhrase(['a', 'b', 'c'])).toBe('a, b and c')
    expect(listPhrase(['a', 'b', 'c', 'd', 'e', 'f'])).toBe('a, b, c and 3 more')
    expect(listPhrase(['a', 'b', 'c', 'd'], 3)).toBe('a, b and 2 more')
  })
})

describe('budgetPhrase', () => {
  it('reads the budget in the city’s currency', () => {
    expect(budgetPhrase('free', TEST_CITY)).toBe('free')
    expect(budgetPhrase('low', TEST_CITY)).toBe('under $20')
    expect(budgetPhrase('any', TEST_CITY)).toBe('at any price')
  })
})

describe('sentenceFor', () => {
  it('writes each screen’s sentence from the answers', () => {
    expect(read('name', full)).toBe('Hi, I’m Sam.')
    expect(read('pledge', full)).toBe('I’m 18 or older, and here with good intent.')
    expect(read('interests', full)).toBe('I’m into board games, pottery and trivia.')
    expect(read('favourites', full)).toBe('Most of all, pottery.')
    expect(read('approach', full)).toBe(
      'Somewhere I know no one, I’d look for one meaningful conversation.',
    )
    expect(read('planning', full)).toBe('When plans get made, I’m someone who plans ahead.')
    expect(read('saturday', full)).toBe(
      'My ideal Saturday with new people is a relaxed café conversation.',
    )
    expect(read('groups', full)).toBe('I open up most in a small group of 3 to 6.')
    expect(read('intents', full)).toBe('I’m here for new friends and collaborators.')
    expect(read('shape', full)).toBe('I’m hoping for a community I belong to.')
    expect(read('when', full)).toBe(
      'I’m usually free weekday evenings and weekend days, going out once a week.',
    )
    expect(read('where', full)).toBe('I’ll happily head to Harbour, and keep it free.')
    expect(read('try', full)).toBe('This month I’d love to try climbing with new people.')
    expect(read('wish', full)).toBe('I’ve always wanted to learn to ski, but nobody I know skis.')
    expect(sentenceFor('firefly', full, TEST_CITY)).toEqual([])
  })

  it('leaves blanks open, saying what goes there', () => {
    const empty = emptyDraft()
    for (const step of STEPS) {
      if (step.id === 'firefly' || step.id === 'where') continue
      expect(hasAnswer(sentenceFor(step.id, empty, TEST_CITY))).toBe(false)
    }
    expect(sentenceFor('approach', empty, TEST_CITY)).toContainEqual({
      kind: 'blank',
      label: 'what you’d do',
    })
    expect(read('pledge', { ...empty, adult: true })).toBe('I’m 18 or older, and here ….')
  })
})

describe('storySentence', () => {
  it('leaves out a skipped step', () => {
    expect(storySentence('approach', blank, TEST_CITY)).toBeNull()
  })

  it('drops the open half of a part-answered sentence', () => {
    const text = (draft: Partial<Draft>, step: Parameters<typeof storySentence>[0]) => {
      const sentence = storySentence(step, { ...blank, ...draft }, TEST_CITY)
      return sentence && sentenceText(sentence)
    }
    expect(text({ freeTimes: ['weekend-days'] }, 'when')).toBe('I’m usually free weekend days.')
    expect(text({ pace: 'monthly' }, 'when')).toBe('I go out about once a month.')
    expect(text({}, 'where')).toBe('I keep events under $20.')
    expect(text({ budget: 'any' }, 'where')).toBe('I’m fine with any price.')
    expect(text({ wishTry: 'surf' }, 'wish')).toBe('I’ve always wanted to surf.')
    expect(text({ wishBut: 'too shy' }, 'wish')).toBeNull()
    expect(text({ wishTry: 'surf', wishBut: 'too shy' }, 'wish')).toBe(
      'I’ve always wanted to surf, but too shy.',
    )
  })
})

describe('story', () => {
  it('writes one paragraph per dimension, linking each back to its first question', () => {
    const blocks = story(full, TEST_CITY)
    expect(blocks.map((b) => [b.dimension.id, b.editStep, b.lines.length])).toEqual([
      ['interests', 'interests', 2],
      ['personality', 'approach', 2],
      ['energy', 'saturday', 2],
      ['intentions', 'intents', 2],
      ['lifestyle', 'when', 2],
      ['experiences', 'try', 2],
    ])
  })

  it('says nothing for a skipped dimension', () => {
    const blocks = story(blank, TEST_CITY)
    expect(blocks.find((b) => b.dimension.id === 'personality')?.lines).toEqual([])
  })

  it('spells out every item in the finished story', () => {
    const many: Draft = {
      ...full,
      interests: ['board-games', 'pottery', 'trivia', 'hiking', 'yoga'],
      neighbourhoods: ['Harbour', 'Old Town', 'Hillside', 'Docks'],
    }
    const text = story(many, TEST_CITY)
      .flatMap((b) => b.lines)
      .map((line) => sentenceText(line.sentence))
      .join(' ')
    expect(text).toContain('board games, pottery, trivia, hiking and yoga')
    expect(text).toContain('Harbour, Old Town, Hillside and Docks')
    expect(read('interests', many)).toBe('I’m into board games, pottery, trivia and 2 more.')
  })
})

describe('storySoFar', () => {
  it('collects what was written before a step, skipping what was skipped', () => {
    expect(storySoFar('name', full, TEST_CITY)).toEqual([])
    const lines = storySoFar('planning', { ...full, topInterests: [] }, TEST_CITY)
    expect(lines.map((line) => line.step)).toEqual(['name', 'pledge', 'interests', 'approach'])
  })
})

describe('sparks', () => {
  it('draws three sparks from what the person enjoys, how they connect and what they’re after', () => {
    expect(sparks(full)).toEqual([
      { label: 'Maker at heart', step: 'favourites' },
      { label: 'Meaningful conversations', step: 'approach' },
      { label: 'Here for community', step: 'shape' },
    ])
  })

  it('describes each walking-in answer as the person put it, never its opposite', () => {
    const label = (approach: Draft['approach']) => sparks({ ...blank, approach })[1]?.label
    expect(label('easy')).toBe('Breaks the ice')
    expect(label('warm-up')).toBe('Warms up with a nudge')
    expect(label('one-good')).toBe('Meaningful conversations')
    expect(label('with-someone')).toBe('Better with a familiar face')
  })

  it('falls back to other answers, and shows fewer when there’s less to go on', () => {
    expect(sparks({ ...blank, saturday: 'adventure', planning: 'organiser' })).toEqual([
      { label: 'Game-night regular', step: 'interests' },
      { label: 'Up for adventure', step: 'saturday' },
      { label: 'The organiser', step: 'planning' },
    ])
    expect(sparks({ ...emptyDraft() })).toEqual([])
  })
})
