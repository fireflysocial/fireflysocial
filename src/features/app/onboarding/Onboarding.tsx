import { useEffect, useRef, useState, type JSX } from 'react'
import { Link, Navigate, useNavigate, useParams, useSearchParams } from 'react-router'
import { ArrowIcon } from '../../../components/ArrowIcon.tsx'
import { loadDraft, saveDraft } from '../../../data/onboardingDraft.ts'
import {
  DIMENSIONS,
  dimensionsDone,
  draftFromProfile,
  emptyDraft,
  firstIncompleteStep,
  isStepId,
  REVEAL,
  stepAnswered,
  stepById,
  stepComplete,
  stepPosition,
  stepUrl,
  toProfile,
  type Draft,
  type StepId,
} from '../../../lib/onboarding.ts'
import { sentenceFor } from '../../../lib/story.ts'
import { useAppState } from '../appState.ts'
import { useClock } from '../clock.ts'
import { GateScreen } from '../GateScreen.tsx'
import { SentenceView } from './SentenceView.tsx'
import { StepFavourites } from './StepFavourites.tsx'
import { StepFirefly } from './StepFirefly.tsx'
import { StepIntents } from './StepIntents.tsx'
import { StepInterests } from './StepInterests.tsx'
import { StepName } from './StepName.tsx'
import { StepPickOne } from './StepPickOne.tsx'
import { StepPledge } from './StepPledge.tsx'
import { StepTry } from './StepTry.tsx'
import { StepWhen } from './StepWhen.tsx'
import { StepWhere } from './StepWhere.tsx'
import { StepWish } from './StepWish.tsx'
import { StorySoFar } from './StorySoFar.tsx'
import type { StepProps } from './stepProps.ts'

/**
 * Steps whose answer is a list. The resting light would run under every line of it, so these
 * keep their answers in plain Ink; single-phrase answers keep the light until Continue.
 */
const LIST_STEPS = new Set<StepId>(['interests', 'favourites', 'intents', 'try'])

/** Steps that draw their own sentence, because the person types straight into it. */
const OWN_SENTENCE = new Set<StepId>(['name', 'wish'])

/** The question under each sentence: what the person is actually being asked. The name, the wish
 *  and the reveal draw their own. */
const PROMPTS: Record<StepId, string> = {
  name: '',
  wish: '',
  firefly: '',
  pledge: 'Firefly is for adults who come to meet people with a shared purpose.',
  interests: 'What makes you, you? Tap what you genuinely enjoy.',
  favourites: 'Which of these matter most? Pick up to 3 and they’ll count for more.',
  approach: 'You’re at an event where you don’t know anyone. What sounds most like you?',
  planning: 'When you’re making plans, you’re usually…',
  saturday: 'Your ideal Saturday with new people looks like…',
  groups: 'Where do you open up most?',
  intents: 'What brings you to Firefly? Tap any.',
  shape: 'What kind of connections are you hoping to build?',
  when: 'When are you usually free, and how often would you like to go out?',
  where: 'Where would you happily go? Pick from the list: Firefly never uses your location.',
  try: 'What would you love to do with new people this month? Up to 5 you’d genuinely try.',
}

const STEP_VIEWS: Record<StepId, (props: StepProps) => JSX.Element> = {
  name: StepName,
  pledge: StepPledge,
  interests: StepInterests,
  favourites: StepFavourites,
  approach: (props) => <StepPickOne step="approach" {...props} />,
  planning: (props) => <StepPickOne step="planning" {...props} />,
  saturday: (props) => <StepPickOne step="saturday" {...props} />,
  groups: (props) => <StepPickOne step="groups" {...props} />,
  intents: StepIntents,
  shape: (props) => <StepPickOne step="shape" {...props} />,
  when: StepWhen,
  where: StepWhere,
  try: StepTry,
  wish: StepWish,
  firefly: StepFirefly,
}

/** Onboarding for a signed-in person. Sends everyone else where they belong. */
export function Onboarding() {
  const { gate } = useAppState()
  if (gate === 'onboarding' || gate === 'ready') return <OnboardingSteps />
  return <GateScreen gate={gate} />
}

/**
 * The profile, written as you go: each screen is one sentence the person completes by tapping,
 * under a six-part index of the dimensions, ending on "Meet your Firefly" and then the feed. Each
 * step has its own URL, so the phone's back gesture works. Answers in progress stay on this device
 * until the last screen saves them to the account; someone changing their answers starts from
 * their saved profile, on the finished story.
 */
function OnboardingSteps() {
  const { step: param } = useParams()
  const [search] = useSearchParams()
  const navigate = useNavigate()
  const clock = useClock()
  const { profile, city, completeOnboarding } = useAppState()
  const editing = profile !== null
  const [draft, setDraft] = useState<Draft>(() =>
    profile ? draftFromProfile(profile) : (loadDraft()?.draft ?? emptyDraft()),
  )
  const [saving, setSaving] = useState(false)
  const [saveFailed, setSaveFailed] = useState(false)

  const step = isStepId(param) ? stepById(param) : null

  useEffect(() => {
    if (!editing && step) saveDraft(draft, step.id)
  }, [editing, draft, step])

  // Each new step starts at the top, with focus on its sentence: screen readers announce it, and
  // Continue doesn't keep a focus ring from the step before.
  const stepId = step?.id
  const opened = useRef(false)
  useEffect(() => {
    if (!opened.current) {
      opened.current = true
      return
    }
    document.documentElement.scrollTop = 0
    document.getElementById('step-title')?.focus({ preventScroll: true })
  }, [stepId])

  if (!step) return <Navigate to={stepUrl(editing ? REVEAL : 'name')} replace />
  const missing = firstIncompleteStep(draft)
  const position = stepPosition(step)
  // Opening a later step directly: go back to the first required answer still missing.
  if (missing !== null && stepPosition(stepById(missing)).number < position.number) {
    return <Navigate to={stepUrl(missing)} replace />
  }

  const update = (change: Partial<Draft>) => {
    setSaveFailed(false)
    setDraft((d) => ({ ...d, ...change }))
  }
  const View = STEP_VIEWS[step.id]
  const backToReveal = search.get('then') === REVEAL && step.id !== REVEAL
  const next = backToReveal ? REVEAL : position.next

  const onContinue = async () => {
    if (next) {
      void navigate(stepUrl(next), { replace: backToReveal })
      return
    }
    // Every earlier step is complete here (see the redirect above), so the draft is finished.
    setSaving(true)
    const saved = await completeOnboarding(
      toProfile(draft, city.id, profile?.pledgedAt ?? clock().toISOString()),
    )
    if (saved) {
      void navigate(editing ? '/app/you' : '/app/feed', { replace: true })
      return
    }
    setSaving(false)
    setSaveFailed(true)
  }

  const reveal = step.id === REVEAL
  let label = 'Continue'
  if (backToReveal) label = 'Done'
  else if (reveal) label = editing ? 'Save changes' : 'Show my first events'
  else if (!step.required && !stepAnswered(step.id, draft)) label = 'Skip'
  if (saving) label = 'Saving…'

  const done = dimensionsDone(step)
  const where = position.dimension
    ? `${position.dimension.label}, ${String(position.dimensionNumber)} of ${String(DIMENSIONS.length)}`
    : reveal
      ? 'All six done'
      : 'Getting started'

  return (
    <main className={reveal ? 'ob ob--reveal' : 'ob'} id="main">
      <div className="ob-top">
        {position.number > 1 ? (
          <button
            type="button"
            className="text-link back"
            onClick={() => {
              void navigate(-1)
            }}
          >
            <ArrowIcon direction="left" />
            Back
          </button>
        ) : editing ? (
          <Link className="text-link back" to={stepUrl(REVEAL)}>
            <ArrowIcon direction="left" />
            Cancel
          </Link>
        ) : (
          <span aria-hidden="true" />
        )}
        <div
          className="ob-index"
          role="progressbar"
          aria-label="Your Firefly profile"
          aria-valuemin={0}
          aria-valuemax={DIMENSIONS.length}
          aria-valuenow={done}
          aria-valuetext={where}
        >
          {DIMENSIONS.map((dimension, i) => (
            <span
              key={dimension.id}
              className={
                i < done ? 'is-done' : i === done && position.dimension ? 'is-now' : undefined
              }
            />
          ))}
        </div>
        {/* Where the person is, in words; the progress bar says the same to screen readers. */}
        <p className="ob-where" aria-hidden="true">
          {position.dimension ? (
            <>
              <span className="ob-where__dim">{position.dimension.label}</span>{' '}
              {position.dimensionNumber}/{DIMENSIONS.length}
            </>
          ) : (
            reveal && 'Meet your Firefly'
          )}
        </p>
      </div>

      {reveal ? (
        <View draft={draft} update={update} />
      ) : (
        // Keyed by step, so each new sentence arrives as the story so far settles above it.
        <div
          className={OWN_SENTENCE.has(step.id) ? 'ob-step ob-step--solo' : 'ob-step'}
          key={step.id}
        >
          {OWN_SENTENCE.has(step.id) ? (
            <View draft={draft} update={update} />
          ) : (
            <>
              <div className="ob-story">
                <StorySoFar step={step.id} draft={draft} />
                <h1 className="ob-sentence" id="step-title" tabIndex={-1}>
                  <SentenceView
                    sentence={sentenceFor(step.id, draft, city)}
                    live={!LIST_STEPS.has(step.id)}
                  />
                </h1>
                <p className="ob-prompt" id="step-prompt">
                  {PROMPTS[step.id]}
                </p>
              </div>
              <div className="ob-answers">
                <View draft={draft} update={update} />
              </div>
            </>
          )}
        </div>
      )}

      <div className="ob-foot">
        {saveFailed && (
          <p className="field-error" role="alert">
            We couldn’t save your answers. Check your connection and try again.
          </p>
        )}
        {!reveal && <p className="ob-foot__note">Private to you. Change it any time.</p>}
        <button
          type="button"
          className={
            reveal ? 'btn btn--glow' : label === 'Skip' ? 'btn btn--quiet' : 'btn btn--ink'
          }
          disabled={saving || !stepComplete(step.id, draft)}
          onClick={() => {
            void onContinue()
          }}
        >
          <span>{label}</span>
          <ArrowIcon direction="right" />
        </button>
      </div>
    </main>
  )
}
