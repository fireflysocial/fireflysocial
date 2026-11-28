import type { Draft, StepId } from '../../../lib/onboarding.ts'
import { storySoFar } from '../../../lib/story.ts'
import { useAppState } from '../appState.ts'
import { SentenceView } from './SentenceView.tsx'

/** How many earlier sentences show above the one being written: whole sentences, never cut. */
const SHOWN = 2

/**
 * The last sentences written, small and quiet above the sentence being written: the profile
 * visibly growing as the person goes. The reveal reads it all back properly.
 */
export function StorySoFar({ step, draft }: { step: StepId; draft: Draft }) {
  const { city } = useAppState()
  // Never empty: it's drawn from the pledge on, and the name before it is required.
  const lines = storySoFar(step, draft, city).slice(-SHOWN)
  return (
    <div className="ob-sofar" aria-hidden="true">
      <p>
        {lines.map(({ step: from, sentence }) => (
          <span key={from}>
            <SentenceView sentence={sentence} />{' '}
          </span>
        ))}
      </p>
    </div>
  )
}
