import type { StepProps } from './stepProps.ts'

/** 18+ and the respect pledge (v4 step 3). Both are required. */
export function StepPledge({ draft, update }: StepProps) {
  return (
    <fieldset className="ob-checks" aria-labelledby="step-prompt">
      <label className="ob-row">
        <input
          type="checkbox"
          checked={draft.adult}
          onChange={(e) => {
            update({ adult: e.target.checked })
          }}
        />
        <span className="ob-row__text">I’m 18 or older</span>
        <span className="ob-row__mark" aria-hidden="true" />
      </label>
      <label className="ob-row">
        <input
          type="checkbox"
          checked={draft.pledge}
          onChange={(e) => {
            update({ pledge: e.target.checked })
          }}
        />
        <span className="ob-row__text">
          I’m here to meet people with good intent
          <span className="ob-row__hint">No selling, no spam, no unwanted advances.</span>
        </span>
        <span className="ob-row__mark" aria-hidden="true" />
      </label>
    </fieldset>
  )
}
