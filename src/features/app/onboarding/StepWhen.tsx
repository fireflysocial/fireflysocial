import { FREE_TIMES, PACES } from '../../../lib/profile.ts'
import { AnswerRows } from './AnswerRows.tsx'
import { ChipSet } from './ChipSet.tsx'
import type { StepProps } from './stepProps.ts'

/** When the person is free (v4 step 7), and how often they'd like to go out. No streaks. */
export function StepWhen({ draft, update }: StepProps) {
  return (
    <div className="ob-parts">
      <ChipSet
        label="Free"
        options={FREE_TIMES}
        picked={draft.freeTimes}
        onChange={(freeTimes) => {
          update({ freeTimes })
        }}
      />
      <div className="ob-part">
        <h2 className="a-chips__label" id="pace-label">
          How often
        </h2>
        <AnswerRows
          name="pace"
          labelledBy="pace-label"
          answers={PACES}
          value={draft.pace}
          onChange={(pace) => {
            update({ pace })
          }}
        />
      </div>
    </div>
  )
}
