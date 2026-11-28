import type { Draft } from '../../../lib/onboarding.ts'
import {
  APPROACHES,
  CONNECTION_SHAPES,
  GROUP_SIZES,
  PLANNING_STYLES,
  SATURDAYS,
} from '../../../lib/profile.ts'
import { AnswerRows } from './AnswerRows.tsx'
import type { StepProps } from './stepProps.ts'

export type PickOneStep = 'approach' | 'planning' | 'saturday' | 'groups' | 'shape'

/** Each scenario question: its answers, and the draft field the answer goes in. */
const QUESTIONS = {
  approach: { answers: APPROACHES, field: 'approach' },
  planning: { answers: PLANNING_STYLES, field: 'planning' },
  saturday: { answers: SATURDAYS, field: 'saturday' },
  groups: { answers: GROUP_SIZES, field: 'groupSize' },
  shape: { answers: CONNECTION_SHAPES, field: 'connectionShape' },
} as const satisfies Record<PickOneStep, { answers: readonly { id: string }[]; field: keyof Draft }>

/**
 * The scenario questions: pick one of four, each a moment from real life rather than a label to
 * put on yourself. Answers feed flexible preferences, and every one can be changed later.
 */
export function StepPickOne({ step, draft, update }: StepProps & { step: PickOneStep }) {
  const { answers, field } = QUESTIONS[step]
  return (
    <AnswerRows<string>
      name={step}
      answers={answers}
      value={draft[field]}
      onChange={(value) => {
        update({ [field]: value })
      }}
    />
  )
}
