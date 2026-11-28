import { cleanWish, MAX_WISH } from '../../../lib/profile.ts'
import { StorySoFar } from './StorySoFar.tsx'
import type { StepProps } from './stepProps.ts'

/**
 * "I've always wanted to ___, but ___.", typed straight into the sentence: an unmet plan Firefly
 * can help with. Private, shown back only to the person, and never sent to an AI provider
 * (CLAUDE.md §8.15). The light sits on the blank that comes next, then stays on the last one.
 */
export function StepWish({ draft, update }: StepProps) {
  const tried = cleanWish(draft.wishTry) !== ''
  return (
    <>
      <div className="ob-story">
        <StorySoFar step="wish" draft={draft} />
        <h1 className="ob-sentence" id="step-title" tabIndex={-1}>
          <span>I’ve always wanted to </span>
          <label className="visually-hidden" htmlFor="wish-try">
            I’ve always wanted to…
          </label>
          {/* Each field keeps its punctuation with it, so a line never starts with a comma. */}
          <span className="ob-keep">
            <input
              id="wish-try"
              className={tried ? 'ob-inline-field ob-inline-field--quiet' : 'ob-inline-field'}
              type="text"
              enterKeyHint="next"
              maxLength={MAX_WISH}
              placeholder="do what"
              value={draft.wishTry}
              aria-describedby="step-prompt"
              onChange={(e) => {
                update({ wishTry: e.target.value })
              }}
            />
            <span>,</span>
          </span>
          <span> but </span>
          <label className="visually-hidden" htmlFor="wish-but">
            …but
          </label>
          <span className="ob-keep">
            <input
              id="wish-but"
              className={tried ? 'ob-inline-field' : 'ob-inline-field ob-inline-field--quiet'}
              type="text"
              enterKeyHint="done"
              maxLength={MAX_WISH}
              placeholder="what stopped you"
              value={draft.wishBut}
              aria-describedby="step-prompt"
              onChange={(e) => {
                update({ wishBut: e.target.value })
              }}
            />
            <span aria-hidden="true">.</span>
          </span>
        </h1>
        <p className="ob-prompt" id="step-prompt">
          Something you’ve always wanted to try, but haven’t found the right people for? Optional,
          and only you see it.
        </p>
      </div>
      <div className="ob-answers" />
    </>
  )
}
