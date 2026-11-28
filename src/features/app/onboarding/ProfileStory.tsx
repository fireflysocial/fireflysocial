import { Fragment } from 'react'
import { Link } from 'react-router'
import { stepUrl, type Draft } from '../../../lib/onboarding.ts'
import { story } from '../../../lib/story.ts'
import { useAppState } from '../appState.ts'
import { SentenceView } from './SentenceView.tsx'

/**
 * The person's profile as one continuous first-person paragraph, every list spelled out. Each
 * answer is a link to change it; dimensions skipped so far are offered underneath. Used by "Meet
 * your Firefly" and You.
 */
export function ProfileStory({ answers }: { answers: Draft }) {
  const { city } = useAppState()
  const blocks = story(answers, city)
  const lines = blocks.flatMap((block) => block.lines)
  const skipped = blocks.filter((block) => block.lines.length === 0)
  return (
    <div className="ob-profile">
      <p className="ob-para">
        {lines.map(({ step, sentence }) => (
          <span key={step}>
            <SentenceView sentence={sentence} editStep={step} />{' '}
          </span>
        ))}
      </p>
      {skipped.length > 0 && (
        <p className="ob-skipped">
          Skipped for now:{' '}
          {skipped.map(({ dimension, editStep }, i) => (
            <Fragment key={dimension.id}>
              {i > 0 && ', '}
              <Link
                className="ob-skipped__add"
                to={stepUrl(editStep, true)}
                aria-label={`Add ${dimension.label.toLowerCase()}`}
              >
                {dimension.label.toLowerCase()}
              </Link>
            </Fragment>
          ))}
          .
        </p>
      )}
    </div>
  )
}
