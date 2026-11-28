import { Link } from 'react-router'
import { interestLabel } from '../../../lib/interests.ts'
import { stepUrl } from '../../../lib/onboarding.ts'
import { INTENTS } from '../../../lib/profile.ts'
import { sparks } from '../../../lib/story.ts'
import { ProfileStory } from './ProfileStory.tsx'
import type { StepProps } from './stepProps.ts'

/**
 * "Meet your Firefly": the profile the person just wrote, one paragraph per dimension, with three
 * sparks drawn from it. Each part links back to its answers, so it's easy to correct. Says plainly
 * that it's private, and what a pod-mate would see once pods open (labelled as coming next).
 */
export function StepFirefly({ draft }: StepProps) {
  const lit = sparks(draft)
  // The name is always in by now: the reveal can't open without it.
  const name = draft.firstName.trim().replace(/\s+/g, ' ')
  const shown = (draft.topInterests.length > 0 ? draft.topInterests : draft.interests).slice(0, 3)
  const here = INTENTS.filter((i) => draft.intents.includes(i.id)).map((i) => i.label)

  return (
    <>
      <div className="ob-story ob-story--reveal">
        <h1 className="ob-reveal-title" id="step-title" tabIndex={-1}>
          This is your kind of spark, {name}.
        </h1>
        {lit.length > 0 && (
          <ul className="ob-sparks" aria-label="Your sparks">
            {lit.map((spark) => (
              <li key={spark.label}>
                <Link className="ob-spark" to={stepUrl(spark.step, true)}>
                  {spark.label}
                </Link>
              </li>
            ))}
          </ul>
        )}
        <p className="ob-prompt" id="step-prompt">
          Drawn from today’s answers, not a label to live up to. People change: tap anything to
          change it.
        </p>
      </div>

      <div className="ob-answers ob-answers--reveal">
        <h2 className="visually-hidden">Your profile</h2>
        <ProfileStory answers={draft} />

        <section className="ob-privacy" aria-labelledby="privacy-title">
          <h2 className="subtitle" id="privacy-title">
            Only you can see this
          </h2>
          <p className="a-muted">
            Firefly uses your answers to pick events for you. Nobody else can see them, and Firefly
            never uses your location.
          </p>
          <div className="ob-preview">
            <p className="ctx ctx--dusk">Coming next</p>
            <p>
              When pods open, we’ll ask you first. A pod-mate would see only this much, and never
              your name before you meet:
            </p>
            <ul className="interests" aria-label="What a pod-mate would see">
              {shown.map((id) => (
                <li key={id} className="is-shared">
                  {interestLabel(id)}
                </li>
              ))}
              {here.map((label) => (
                <li key={label}>{label}</li>
              ))}
            </ul>
          </div>
        </section>
      </div>
    </>
  )
}
