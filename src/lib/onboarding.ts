import { MAX_INTERESTS, MIN_INTERESTS } from './interests.ts'
import {
  cleanFirstName,
  cleanWish,
  MAX_TOP_INTERESTS,
  parseAnswers,
  pickAnswers,
  wantsProject,
  type Answers,
  type Profile,
} from './profile.ts'

/**
 * Onboarding, after sign-up (decided 2026-11-28): a hello, then six dimensions of two screens
 * each, then "Meet your Firefly". Every screen is one sentence of a first-person profile that the
 * person completes by tapping; the last screen is the whole paragraph. Only a first name, the
 * pledge and three interests are required; everything else has Skip. Work, project, languages,
 * new-in-town, accessibility and event style are asked later, from You ("Tune your feed").
 */
export const SECTIONS = [
  'hello',
  'interests',
  'personality',
  'energy',
  'intentions',
  'lifestyle',
  'experiences',
  'firefly',
] as const
export type SectionId = (typeof SECTIONS)[number]

/** The six dimensions of a Firefly profile, in order, with the line that explains each. */
export const DIMENSIONS = [
  { id: 'interests', label: 'Interests', about: 'What you genuinely enjoy' },
  { id: 'personality', label: 'Personality', about: 'How you think and interact' },
  { id: 'energy', label: 'Social energy', about: 'How you like to connect' },
  { id: 'intentions', label: 'Intentions', about: 'Who you hope to meet' },
  { id: 'lifestyle', label: 'Lifestyle', about: 'When and where you go out' },
  { id: 'experiences', label: 'Experiences', about: 'What you’d love to try' },
] as const satisfies readonly { id: SectionId; label: string; about: string }[]
export type Dimension = (typeof DIMENSIONS)[number]
export type DimensionId = Dimension['id']

export const STEPS = [
  { id: 'name', section: 'hello', required: true },
  { id: 'pledge', section: 'hello', required: true },
  { id: 'interests', section: 'interests', required: true },
  { id: 'favourites', section: 'interests', required: false },
  { id: 'approach', section: 'personality', required: false },
  { id: 'planning', section: 'personality', required: false },
  { id: 'saturday', section: 'energy', required: false },
  { id: 'groups', section: 'energy', required: false },
  { id: 'intents', section: 'intentions', required: false },
  { id: 'shape', section: 'intentions', required: false },
  { id: 'when', section: 'lifestyle', required: false },
  { id: 'where', section: 'lifestyle', required: false },
  { id: 'try', section: 'experiences', required: false },
  { id: 'wish', section: 'experiences', required: false },
  { id: 'firefly', section: 'firefly', required: false },
] as const satisfies readonly { id: string; section: SectionId; required: boolean }[]

export type Step = (typeof STEPS)[number]
export type StepId = Step['id']

/** The screen that shows the finished profile, and where editing an answer returns to. */
export const REVEAL: StepId = 'firefly'

/** Where a step lives. With `thenReveal`, Continue goes back to the finished profile. */
export function stepUrl(step: StepId, thenReveal = false): string {
  return `/app/start/${step}${thenReveal ? `?then=${REVEAL}` : ''}`
}

export interface Draft extends Answers {
  adult: boolean
  pledge: boolean
}

export function emptyDraft(): Draft {
  return {
    adult: false,
    pledge: false,
    firstName: '',
    intents: [],
    workArea: null,
    projectRoles: [],
    projectStage: null,
    interests: [],
    topInterests: [],
    eventStyle: null,
    groupSize: null,
    approach: null,
    planning: null,
    saturday: null,
    connectionShape: null,
    languages: [],
    learning: [],
    freeTimes: [],
    pace: null,
    neighbourhoods: [],
    // Free or low cost by default (v3 #16).
    budget: 'low',
    newcomer: null,
    accessNeeds: [],
    tryActivities: [],
    wishTry: '',
    wishBut: '',
  }
}

/** Someone changing their answers has already confirmed 18+ and the pledge. */
export function draftFromProfile(profile: Profile): Draft {
  // Lists are replaced, never changed in place (see toggle), so a shallow copy is enough.
  return { ...pickAnswers(profile), adult: true, pledge: true }
}

/** Validates a draft kept on the device between screens. Untrusted, like any stored data. */
export function parseDraft(raw: unknown): Draft | null {
  const answers = parseAnswers(raw)
  if (!answers || typeof raw !== 'object' || raw === null) return null
  const { adult, pledge }: Record<string, unknown> = { ...raw }
  if (typeof adult !== 'boolean' || typeof pledge !== 'boolean') return null
  return { ...answers, adult, pledge }
}

export function isStepId(value: unknown): value is StepId {
  return STEPS.some((step) => step.id === value)
}

export function stepById(id: StepId): Step {
  // Every StepId names a step, so the lookup always finds one.
  /* v8 ignore next -- @preserve */
  return STEPS.find((step) => step.id === id) ?? STEPS[0]
}

/** Whether a step's required answers are in. Optional steps are always complete. */
export function stepComplete(id: StepId, draft: Draft): boolean {
  switch (id) {
    case 'name':
      return cleanFirstName(draft.firstName) !== null
    case 'pledge':
      return draft.adult && draft.pledge
    case 'interests':
      return draft.interests.length >= MIN_INTERESTS
    default:
      return true
  }
}

/** Whether the person has answered an optional step (so its button says Continue, not Skip). */
export function stepAnswered(id: StepId, draft: Draft): boolean {
  switch (id) {
    case 'favourites':
      return draft.topInterests.length > 0
    case 'approach':
      return draft.approach !== null
    case 'planning':
      return draft.planning !== null
    case 'saturday':
      return draft.saturday !== null
    case 'groups':
      return draft.groupSize !== null
    case 'intents':
      return draft.intents.length > 0
    case 'shape':
      return draft.connectionShape !== null
    case 'when':
      return draft.freeTimes.length > 0 || draft.pace !== null
    // The budget always has an answer, so this screen is answered once a neighbourhood is in.
    case 'where':
      return draft.neighbourhoods.length > 0
    case 'try':
      return draft.tryActivities.length > 0
    case 'wish':
      return cleanWish(draft.wishTry) !== '' || cleanWish(draft.wishBut) !== ''
    default:
      // Required steps, and the reveal.
      return true
  }
}

/** The first step with a missing required answer, or null when the draft is ready. */
export function firstIncompleteStep(draft: Draft): StepId | null {
  return STEPS.find((step) => !stepComplete(step.id, draft))?.id ?? null
}

/** Where a step sits: its dimension, its place among the screens, and what comes before and next. */
export function stepPosition(step: Step) {
  const index = STEPS.indexOf(step)
  const inSection = STEPS.filter((s) => s.section === step.section)
  const dimension = DIMENSIONS.find((d) => d.id === step.section) ?? null
  return {
    /** 1-based number of this screen. */
    number: index + 1,
    total: STEPS.length,
    /** The dimension (null for the hello and the reveal) and its 1-based number out of six. */
    dimension,
    dimensionNumber: dimension ? DIMENSIONS.indexOf(dimension) + 1 : 0,
    /** 1-based place of this screen within its section, and the section's size. */
    inSection: inSection.indexOf(step) + 1,
    sectionSize: inSection.length,
    previous: STEPS[index - 1]?.id ?? null,
    next: STEPS[index + 1]?.id ?? null,
  }
}

/** How many of the six dimensions are behind the person on this step (for the index line). */
export function dimensionsDone(step: Step): number {
  if (step.section === 'hello') return 0
  if (step.section === 'firefly') return DIMENSIONS.length
  return DIMENSIONS.findIndex((d) => d.id === step.section)
}

/** Builds the profile from a finished draft. Throws if a required answer is missing. */
export function toProfile(draft: Draft, cityId: string, pledgedAt: string): Profile {
  const firstName = cleanFirstName(draft.firstName)
  if (!firstName || firstIncompleteStep(draft) !== null) {
    throw new Error('Onboarding is not finished')
  }
  const answers = pickAnswers(draft)
  const project = wantsProject(answers.intents)
  return {
    ...answers,
    firstName,
    // Project answers only mean something to people looking for a co-founder or collaborators.
    projectRoles: project ? answers.projectRoles : [],
    projectStage: project ? answers.projectStage : null,
    // Favourites are only ever among the person's interests, even after un-picking one.
    topInterests: answers.topInterests
      .filter((id) => answers.interests.includes(id))
      .slice(0, MAX_TOP_INTERESTS),
    wishTry: cleanWish(answers.wishTry),
    wishBut: cleanWish(answers.wishBut),
    cityId,
    pledgedAt,
  }
}

/** Adds or removes one item from a list of picks. */
export function toggle<T>(list: readonly T[], item: T): T[] {
  return list.includes(item) ? list.filter((x) => x !== item) : [...list, item]
}

/** Like toggle, but adding stops at `max` (removing always works). */
export function toggleUpTo<T>(list: readonly T[], item: T, max: number): T[] {
  if (!list.includes(item) && list.length >= max) return [...list]
  return toggle(list, item)
}

/** Picking interests: un-picking one also drops it from the favourites. */
export function toggleInterest(draft: Draft, id: Draft['interests'][number]): Partial<Draft> {
  const interests = toggleUpTo(draft.interests, id, MAX_INTERESTS)
  return { interests, topInterests: draft.topInterests.filter((t) => interests.includes(t)) }
}
