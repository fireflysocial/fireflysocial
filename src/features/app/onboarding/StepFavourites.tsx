import { interestLabel } from '../../../lib/interests.ts'
import { MAX_TOP_INTERESTS } from '../../../lib/profile.ts'
import { ChipSet } from './ChipSet.tsx'
import type { StepProps } from './stepProps.ts'

/** Which 1–3 interests matter most, so every interest isn't treated the same. */
export function StepFavourites({ draft, update }: StepProps) {
  return (
    <ChipSet
      label="Your interests"
      hideLabel
      options={draft.interests.map((id) => ({ id, label: interestLabel(id) }))}
      picked={draft.topInterests}
      max={MAX_TOP_INTERESTS}
      onChange={(topInterests) => {
        update({ topInterests })
      }}
    />
  )
}
