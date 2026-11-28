import type { City } from './cities.ts'
import { interestGroup, interestLabel, type InterestId } from './interests.ts'
import type { DimensionId, Draft, StepId } from './onboarding.ts'
import { DIMENSIONS, STEPS } from './onboarding.ts'
import { formatPrice } from './price.ts'
import {
  APPROACHES,
  CONNECTION_SHAPES,
  FREE_TIMES,
  GROUP_SIZES,
  INTENTS,
  PACES,
  PLANNING_STYLES,
  SATURDAYS,
  cleanFirstName,
  cleanWish,
  type Answers,
  type BudgetId,
} from './profile.ts'

/*
 * The profile, written as the person answers. Each onboarding screen is one first-person sentence
 * with blanks the person fills by tapping; "Meet your Firefly" is the sentences put together.
 * Pure: the same answers always give the same words.
 */

export type Part =
  | { kind: 'text'; text: string }
  /** Something the person chose or typed. */
  | { kind: 'answer'; text: string }
  /** Still open. `label` says what goes there, for screen readers. */
  | { kind: 'blank'; label: string }

export type Sentence = Part[]

const text = (t: string): Part => ({ kind: 'text', text: t })

function fill(value: string | null, label: string): Part {
  return value ? { kind: 'answer', text: value } : { kind: 'blank', label }
}

/** "a", "a and b", "a, b and c", or "a, b, c and 2 more" past `max`. */
export function listPhrase(items: readonly string[], max = 4): string {
  if (items.length > max) {
    return `${items.slice(0, max - 1).join(', ')} and ${String(items.length - max + 1)} more`
  }
  if (items.length <= 1) return items.join('')
  return `${items.slice(0, -1).join(', ')} and ${String(items.at(-1))}`
}

const lower = (s: string) => s.charAt(0).toLowerCase() + s.slice(1)

const interestList = (ids: readonly InterestId[], max: number) =>
  ids.length > 0
    ? listPhrase(
        ids.map((id) => lower(interestLabel(id))),
        max,
      )
    : null

function labelOf<T extends string>(list: readonly { id: T; label: string }[], id: T | null) {
  const label = list.find((item) => item.id === id)?.label
  return label ? lower(label) : null
}

function phraseOf<T extends string>(list: readonly { id: T; phrase: string }[], id: T | null) {
  return list.find((item) => item.id === id)?.phrase ?? null
}

/** How the budget reads in a sentence: "free", "under $20", "at any price". */
export function budgetPhrase(budget: BudgetId, city: City): string {
  if (budget === 'free') return 'free'
  if (budget === 'low') return `under ${formatPrice(city.lowCostCap, city.currency, city.locale)}`
  return 'at any price'
}

/**
 * The sentence a step writes. Lists are shortened ("and 2 more") so a screen's sentence stays
 * readable; `full` spells every item out, for the finished profile.
 */
export function sentenceFor(step: StepId, a: Draft, city: City, full = false): Sentence {
  const max = full ? Infinity : 4
  switch (step) {
    case 'name':
      return [text('Hi, I’m '), fill(cleanFirstName(a.firstName), 'your first name'), text('.')]
    case 'pledge':
      return [
        text('I’m '),
        fill(a.adult ? '18 or older' : null, '18 or older'),
        text(', and here '),
        fill(a.pledge ? 'with good intent' : null, 'with good intent'),
        text('.'),
      ]
    case 'interests':
      return [
        text('I’m into '),
        fill(interestList(a.interests, max), 'what you’re into'),
        text('.'),
      ]
    case 'favourites':
      return [
        text('Most of all, '),
        fill(interestList(a.topInterests, max), 'what matters most'),
        text('.'),
      ]
    case 'approach':
      return [
        text('Somewhere I know no one, I’d '),
        fill(phraseOf(APPROACHES, a.approach), 'what you’d do'),
        text('.'),
      ]
    case 'planning':
      return [
        text('When plans get made, I’m '),
        fill(phraseOf(PLANNING_STYLES, a.planning), 'how you plan'),
        text('.'),
      ]
    case 'saturday':
      return [
        text('My ideal Saturday with new people is '),
        fill(phraseOf(SATURDAYS, a.saturday), 'your ideal Saturday'),
        text('.'),
      ]
    case 'groups':
      return [
        text('I open up most in '),
        fill(phraseOf(GROUP_SIZES, a.groupSize), 'a group size'),
        text('.'),
      ]
    case 'intents':
      return [
        text('I’m here for '),
        fill(
          a.intents.length > 0
            ? listPhrase(INTENTS.filter((i) => a.intents.includes(i.id)).map((i) => i.reason))
            : null,
          'what brings you here',
        ),
        text('.'),
      ]
    case 'shape':
      return [
        text('I’m hoping for '),
        fill(phraseOf(CONNECTION_SHAPES, a.connectionShape), 'the connections you want'),
        text('.'),
      ]
    case 'when':
      return [
        text('I’m usually free '),
        fill(
          a.freeTimes.length > 0
            ? listPhrase(
                FREE_TIMES.filter((f) => a.freeTimes.includes(f.id)).map((f) => lower(f.label)),
              )
            : null,
          'when you’re free',
        ),
        text(', going out '),
        fill(labelOf(PACES, a.pace), 'how often'),
        text('.'),
      ]
    case 'where':
      return [
        text('I’ll happily head to '),
        fill(
          a.neighbourhoods.length > 0 ? listPhrase(a.neighbourhoods, full ? Infinity : 3) : null,
          'neighbourhoods',
        ),
        text(', and keep it '),
        { kind: 'answer', text: budgetPhrase(a.budget, city) },
        text('.'),
      ]
    case 'try':
      return [
        text('This month I’d love to try '),
        fill(interestList(a.tryActivities, max), 'something new'),
        text(' with new people.'),
      ]
    case 'wish':
      return [
        text('I’ve always wanted to '),
        fill(cleanWish(a.wishTry) || null, 'something you’ve wanted to try'),
        text(', but '),
        fill(cleanWish(a.wishBut) || null, 'what’s held you back'),
        text('.'),
      ]
    case 'firefly':
      return []
  }
}

/** Whether a sentence has any answer in it (an unanswered optional step is left out of a story). */
export function hasAnswer(sentence: Sentence): boolean {
  return sentence.some((part) => part.kind === 'answer')
}

/** The sentence as plain text, blanks as "…" (for screen readers and the previous line). */
export function sentenceText(sentence: Sentence): string {
  return sentence.map((part) => (part.kind === 'blank' ? '…' : part.text)).join('')
}

/**
 * A step's sentence as it reads in the finished story, or null when the step was skipped. Drops
 * the open blanks from a partly answered sentence, so it reads cleanly: "I'm usually free weekday
 * evenings." rather than "…, going out …".
 */
export function storySentence(step: StepId, a: Draft, city: City, full = false): Sentence | null {
  const s = sentenceFor(step, a, city, full)
  if (!hasAnswer(s)) return null
  if (step === 'when' && a.pace === null) return s.slice(0, 2).concat(text('.'))
  if (step === 'when' && a.freeTimes.length === 0) {
    return [text('I go out '), ...s.slice(3)]
  }
  if (step === 'where' && a.neighbourhoods.length === 0) {
    return a.budget === 'any'
      ? [text('I’m fine with '), { kind: 'answer', text: 'any price' }, text('.')]
      : [text('I keep events '), ...s.slice(3)]
  }
  if (step === 'wish' && (cleanWish(a.wishTry) === '' || cleanWish(a.wishBut) === '')) {
    const wish = cleanWish(a.wishTry)
    return wish ? [text('I’ve always wanted to '), { kind: 'answer', text: wish }, text('.')] : null
  }
  return s
}

/** The steps whose sentences make up each dimension's paragraph. */
const DIMENSION_STEPS: Record<DimensionId, readonly [StepId, StepId]> = {
  interests: ['interests', 'favourites'],
  personality: ['approach', 'planning'],
  energy: ['saturday', 'groups'],
  intentions: ['intents', 'shape'],
  lifestyle: ['when', 'where'],
  experiences: ['try', 'wish'],
}

export interface StoryLine {
  /** The step the sentence comes from: where changing it goes. */
  step: StepId
  sentence: Sentence
}

export interface StoryBlock {
  dimension: (typeof DIMENSIONS)[number]
  /** The first step of the dimension: where adding a skipped one goes. */
  editStep: StepId
  /** Empty when every question in the dimension was skipped. */
  lines: StoryLine[]
}

/** The whole profile, dimension by dimension, every list spelled out. */
export function story(a: Draft, city: City): StoryBlock[] {
  return DIMENSIONS.map((dimension) => {
    const steps = DIMENSION_STEPS[dimension.id]
    const lines: StoryLine[] = []
    for (const step of steps) {
      const sentence = storySentence(step, a, city, true)
      if (sentence) lines.push({ step, sentence })
    }
    return { dimension, editStep: steps[0], lines }
  })
}

/** Everything written before `step`, from "Hi, I'm Sam." on, as the person goes. */
export function storySoFar(step: StepId, a: Draft, city: City): StoryLine[] {
  const lines: StoryLine[] = []
  for (const earlier of STEPS.slice(
    0,
    STEPS.findIndex((s) => s.id === step),
  )) {
    const sentence = storySentence(earlier.id, a, city)
    if (sentence) lines.push({ step: earlier.id, sentence })
  }
  return lines
}

export interface Spark {
  label: string
  /** The step whose answer it comes from, so the person can change it. */
  step: StepId
}

const APPROACH_SPARKS = {
  easy: 'Breaks the ice',
  'warm-up': 'Warms up with a nudge',
  'one-good': 'Meaningful conversations',
  'with-someone': 'Better with a familiar face',
} as const

const SATURDAY_SPARKS = {
  explore: 'Curious explorer',
  cafe: 'Café conversations',
  adventure: 'Up for adventure',
  spontaneous: 'Goes with the flow',
} as const

const SHAPE_SPARKS = {
  close: 'A few close people',
  circle: 'A wider circle',
  hobbies: 'Shared-hobby crew',
  community: 'Here for community',
} as const

const PLANNING_SPARKS = {
  organiser: 'The organiser',
  joiner: 'Happy to join',
  spontaneous: 'Last-minute yes',
  planner: 'Plans ahead',
} as const

/**
 * Up to three short sparks for "Meet your Firefly": what the person enjoys, how they connect, and
 * what they're after. Drawn only from today's answers and shown as such, never stored, never a
 * personality type, and each one links back to the answer it came from.
 */
export function sparks(a: Answers): Spark[] {
  const out: Spark[] = []
  const lead = a.topInterests[0] ?? a.interests[0]
  if (lead) {
    out.push({
      label: interestGroup(lead).spark,
      step: a.topInterests[0] ? 'favourites' : 'interests',
    })
  }
  if (a.approach) out.push({ label: APPROACH_SPARKS[a.approach], step: 'approach' })
  else if (a.saturday) out.push({ label: SATURDAY_SPARKS[a.saturday], step: 'saturday' })
  if (a.connectionShape) out.push({ label: SHAPE_SPARKS[a.connectionShape], step: 'shape' })
  else if (a.planning) out.push({ label: PLANNING_SPARKS[a.planning], step: 'planning' })
  return out
}
