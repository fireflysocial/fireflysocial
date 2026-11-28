import { Link } from 'react-router'
import { stepUrl, type StepId } from '../../../lib/onboarding.ts'
import type { Sentence } from '../../../lib/story.ts'

interface SentenceViewProps {
  sentence: Sentence
  /** Makes each answer a link back to this step, to change it. */
  editStep?: StepId
  /** The sentence being written: its light stays on the newest answer once every blank is in. */
  live?: boolean
}

/**
 * A sentence of the person's profile: the scaffolding in Muted, their answers in Ink, and the
 * blanks still open as underlines. The first open blank is lit in Glow: the one light on the
 * screen, where the next answer goes. Once the sentence is complete the light rests under the
 * newest answer. A new answer writes itself in (see app.css).
 */
export function SentenceView({ sentence, editStep, live = false }: SentenceViewProps) {
  const open = sentence.findIndex((part) => part.kind === 'blank')
  const lastAnswer = sentence.findLastIndex((part) => part.kind === 'answer')
  return (
    <>
      {sentence.map((part, i) => {
        if (part.kind === 'text') return <span key={i}>{part.text}</span>
        if (part.kind === 'answer') {
          const lit = live && open === -1 && i === lastAnswer
          const className = lit ? 'ob-answer ob-answer--lit' : 'ob-answer'
          // Keyed by the words, so a changed answer writes itself in again.
          const key = `${String(i)}:${part.text}`
          return editStep ? (
            <Link key={key} className={className} to={stepUrl(editStep, true)}>
              {part.text}
            </Link>
          ) : (
            <span key={key} className={className}>
              {part.text}
            </span>
          )
        }
        return (
          <span key={i} className={i === open ? 'ob-blank ob-blank--open' : 'ob-blank'}>
            <span className="visually-hidden">{part.label}</span>
          </span>
        )
      })}
    </>
  )
}
