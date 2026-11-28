import { MAX_FIRST_NAME } from '../../../lib/profile.ts'
import { useAppState } from '../appState.ts'
import type { StepProps } from './stepProps.ts'

/**
 * The first line of the profile: "Hi, I'm ___." The name is typed straight into the sentence.
 * First name only, to say hello (v4 step 4). The city is skipped while there's one.
 */
export function StepName({ draft, update }: StepProps) {
  const { city } = useAppState()
  return (
    <>
      <div className="ob-story">
        <h1 className="ob-sentence" id="step-title" tabIndex={-1}>
          <span>Hi, I’m </span>
          <label className="visually-hidden" htmlFor="first-name">
            Your first name
          </label>
          <span className="ob-keep">
            <input
              id="first-name"
              className="ob-inline-field"
              type="text"
              autoComplete="given-name"
              autoCapitalize="words"
              enterKeyHint="next"
              maxLength={MAX_FIRST_NAME}
              placeholder="your name"
              value={draft.firstName}
              aria-describedby="step-prompt"
              onChange={(e) => {
                update({ firstName: e.target.value })
              }}
            />
            <span aria-hidden="true">.</span>
          </span>
        </h1>
        <p className="ob-prompt" id="step-prompt">
          Your first name is all we need. You’re in {city.name}, Firefly’s first city.
        </p>
      </div>
      <div className="ob-answers" />
    </>
  )
}
