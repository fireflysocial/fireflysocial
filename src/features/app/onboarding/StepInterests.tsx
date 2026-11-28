import { INTEREST_GROUPS, MAX_INTERESTS, MIN_INTERESTS } from '../../../lib/interests.ts'
import { toggleInterest } from '../../../lib/onboarding.ts'
import { Chip } from '../ui/Chip.tsx'
import type { StepProps } from './stepProps.ts'

/** The core screen (v4 step 6): 3 to 8 interests, in everyday words, grouped loosely. */
export function StepInterests({ draft, update }: StepProps) {
  const count = draft.interests.length
  const full = count >= MAX_INTERESTS
  let status = (
    <>
      <strong>{count}</strong> picked. Tap at least {MIN_INTERESTS}, up to {MAX_INTERESTS}.
    </>
  )
  if (count >= MIN_INTERESTS) {
    status = (
      <>
        <strong>{count}</strong> of {MAX_INTERESTS} picked.
      </>
    )
  }
  if (full) {
    status = (
      <>
        <strong>{MAX_INTERESTS}</strong> picked, the most. Tap one to swap it out.
      </>
    )
  }
  return (
    <>
      <p className="ob-count" aria-live="polite">
        {status}
      </p>
      <div className="ob-groups">
        {INTEREST_GROUPS.map((group) => (
          <div key={group.label} className="a-chips" role="group" aria-label={group.label}>
            <h2 className="a-chips__label">{group.label}</h2>
            {group.interests.map((interest) => {
              const pressed = draft.interests.includes(interest.id)
              return (
                <Chip
                  key={interest.id}
                  pressed={pressed}
                  disabled={full && !pressed}
                  onToggle={() => {
                    update(toggleInterest(draft, interest.id))
                  }}
                >
                  {interest.label}
                </Chip>
              )
            })}
          </div>
        ))}
      </div>
    </>
  )
}
