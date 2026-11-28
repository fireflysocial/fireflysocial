/**
 * Interest chips for onboarding (v4 step 6), grouped loosely, in everyday words. Event categories
 * use the same ids, so ranking is a plain match. `spark` names the group on the "Meet your
 * Firefly" screen; it describes what the person picked today, never a personality type.
 */
export const INTEREST_GROUPS = [
  {
    label: 'Tech & startups',
    spark: 'Builder at heart',
    interests: [
      { id: 'startup-meetups', label: 'Startup meetups' },
      { id: 'hackathons', label: 'Hackathons' },
      { id: 'tech-talks', label: 'Tech talks' },
    ],
  },
  {
    label: 'Careers & networking',
    spark: 'Natural connector',
    interests: [
      { id: 'networking-nights', label: 'Networking nights' },
      { id: 'career-talks', label: 'Career talks' },
    ],
  },
  {
    label: 'Arts & music',
    spark: 'Culture seeker',
    interests: [
      { id: 'gallery-openings', label: 'Gallery openings' },
      { id: 'film-screenings', label: 'Film screenings' },
      { id: 'open-mics', label: 'Open mics' },
    ],
  },
  {
    label: 'Active',
    spark: 'Always moving',
    interests: [
      { id: 'run-clubs', label: 'Run clubs' },
      { id: 'climbing', label: 'Climbing' },
      { id: 'yoga', label: 'Yoga' },
    ],
  },
  {
    label: 'Games',
    spark: 'Game-night regular',
    interests: [
      { id: 'board-games', label: 'Board games' },
      { id: 'trivia', label: 'Trivia' },
    ],
  },
  {
    label: 'Creative',
    spark: 'Maker at heart',
    interests: [
      { id: 'pottery', label: 'Pottery' },
      { id: 'drawing', label: 'Drawing' },
      { id: 'writing', label: 'Writing' },
    ],
  },
  {
    label: 'Food & drink',
    spark: 'Long-table talker',
    interests: [
      { id: 'supper-clubs', label: 'Supper clubs' },
      { id: 'coffee-meetups', label: 'Coffee meetups' },
    ],
  },
  {
    label: 'Learning',
    spark: 'Curious learner',
    interests: [
      { id: 'language-exchange', label: 'Language exchange' },
      { id: 'book-clubs', label: 'Book clubs' },
      { id: 'workshops', label: 'Workshops' },
    ],
  },
  {
    label: 'Outdoors',
    spark: 'Weekend adventurer',
    interests: [
      { id: 'hiking', label: 'Hiking' },
      { id: 'walking-groups', label: 'Walking groups' },
    ],
  },
  {
    label: 'Community',
    spark: 'Shows up for others',
    interests: [
      { id: 'volunteering', label: 'Volunteering' },
      { id: 'newcomer-meetups', label: 'Newcomer meetups' },
    ],
  },
] as const

export type InterestId = (typeof INTEREST_GROUPS)[number]['interests'][number]['id']

const LABELS = new Map<string, string>(
  INTEREST_GROUPS.flatMap((group) => group.interests.map((i) => [i.id, i.label] as const)),
)

export function isInterestId(value: unknown): value is InterestId {
  return typeof value === 'string' && LABELS.has(value)
}

export function interestLabel(id: InterestId): string {
  return String(LABELS.get(id))
}

/** The fewest interests onboarding accepts (v4 step 6). */
export const MIN_INTERESTS = 3
/** The most onboarding offers: past eight, every interest starts to count the same. */
export const MAX_INTERESTS = 8

export type InterestGroup = (typeof INTEREST_GROUPS)[number]

const GROUPS = new Map<string, InterestGroup>(
  INTEREST_GROUPS.flatMap((group) => group.interests.map((i) => [i.id, group] as const)),
)

/** The group an interest belongs to. */
export function interestGroup(id: InterestId): InterestGroup {
  // Every InterestId comes from a group, so the lookup always finds one.
  /* v8 ignore next -- @preserve */
  return GROUPS.get(id) ?? INTEREST_GROUPS[0]
}
