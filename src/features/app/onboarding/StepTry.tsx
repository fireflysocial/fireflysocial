import { INTEREST_GROUPS, type InterestId } from '../../../lib/interests.ts'
import { MAX_TRY_ACTIVITIES } from '../../../lib/profile.ts'
import { ChipSet } from './ChipSet.tsx'
import type { StepProps } from './stepProps.ts'

const EVERYTHING = INTEREST_GROUPS.flatMap(
  (group): readonly { id: InterestId; label: string }[] => group.interests,
)

/** Up to five things the person would genuinely try with new people over the next month. */
export function StepTry({ draft, update }: StepProps) {
  // What they're already into goes last: this screen is about what's new.
  const options = [
    ...EVERYTHING.filter((i) => !draft.interests.includes(i.id)),
    ...EVERYTHING.filter((i) => draft.interests.includes(i.id)),
  ]
  return (
    <ChipSet
      label="Things to try"
      hideLabel
      options={options}
      picked={draft.tryActivities}
      max={MAX_TRY_ACTIVITIES}
      onChange={(tryActivities) => {
        update({ tryActivities })
      }}
    />
  )
}
