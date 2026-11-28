import { INTENTS } from '../../../lib/profile.ts'
import { ChipSet } from './ChipSet.tsx'
import type { StepProps } from './stepProps.ts'

/** What brings the person to Firefly (v4 step 5). Ranks the feed; private, never shown. */
export function StepIntents({ draft, update }: StepProps) {
  return (
    <ChipSet
      label="What brings you here"
      hideLabel
      options={INTENTS}
      picked={draft.intents}
      onChange={(intents) => {
        update({ intents })
      }}
    />
  )
}
