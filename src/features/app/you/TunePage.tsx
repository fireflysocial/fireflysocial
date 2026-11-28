import { useState } from 'react'
import { Link, useNavigate } from 'react-router'
import { ArrowIcon } from '../../../components/ArrowIcon.tsx'
import {
  ACCESS_NEEDS,
  EVENT_STYLES,
  LANGUAGES,
  PROJECT_ROLES,
  PROJECT_STAGES,
  WORK_AREAS,
  wantsProject,
  type Profile,
} from '../../../lib/profile.ts'
import { useAppState, useProfile } from '../appState.ts'
import { ChipSet } from '../onboarding/ChipSet.tsx'
import { ChoiceList } from '../onboarding/ChoiceList.tsx'

const NEWCOMER = [
  { id: 'yes', label: 'Yes, I’m new here' },
  { id: 'no', label: 'No, I’ve been here a while' },
] as const

/**
 * "Tune your feed": the answers that aren't part of onboarding (decided 2026-11-28), asked later
 * so the first run stays short. Each one only changes which events the person sees. Private, like
 * the rest of the profile.
 */
export function TunePage() {
  const profile = useProfile()
  const { city, completeOnboarding } = useAppState()
  const navigate = useNavigate()
  const [answers, setAnswers] = useState<Profile>(profile)
  const [saving, setSaving] = useState(false)
  const [failed, setFailed] = useState(false)
  const update = (change: Partial<Profile>) => {
    setFailed(false)
    setAnswers((a) => ({ ...a, ...change }))
  }

  const onSave = async () => {
    setSaving(true)
    const project = wantsProject(answers.intents)
    const saved = await completeOnboarding({
      ...answers,
      projectRoles: project ? answers.projectRoles : [],
      projectStage: project ? answers.projectStage : null,
    })
    if (saved) {
      void navigate('/app/you')
      return
    }
    setSaving(false)
    setFailed(true)
  }

  return (
    <div className="stack tune">
      <header className="stack stack--tight">
        <Link className="text-link back" to="/app/you">
          <ArrowIcon direction="left" />
          You
        </Link>
        <h1 className="title">Tune your feed</h1>
        <p className="a-muted">Answer any, skip the rest. Only you can see these.</p>
      </header>

      <section className="stack stack--tight">
        <h2 className="subtitle" id="work-label">
          What you spend your days on
        </h2>
        <ChoiceList
          name="work"
          labelledBy="work-label"
          choices={WORK_AREAS}
          value={answers.workArea}
          onChange={(workArea) => {
            update({ workArea })
          }}
        />
      </section>

      {wantsProject(answers.intents) && (
        <section className="stack stack--tight">
          <h2 className="subtitle">The project side</h2>
          <ChipSet
            label="What you’d bring"
            options={PROJECT_ROLES}
            picked={answers.projectRoles}
            onChange={(projectRoles) => {
              update({ projectRoles })
            }}
          />
          <h3 className="a-chips__label" id="stage-label">
            Where your idea is at
          </h3>
          <ChoiceList
            name="stage"
            labelledBy="stage-label"
            choices={PROJECT_STAGES}
            value={answers.projectStage}
            onChange={(projectStage) => {
              update({ projectStage })
            }}
          />
        </section>
      )}

      <section className="stack stack--tight">
        <h2 className="subtitle" id="style-label">
          The kind of event that suits you
        </h2>
        <ChoiceList
          name="style"
          labelledBy="style-label"
          choices={EVENT_STYLES}
          value={answers.eventStyle}
          onChange={(eventStyle) => {
            update({ eventStyle })
          }}
        />
      </section>

      <section className="stack stack--tight">
        <h2 className="subtitle">Languages</h2>
        <ChipSet
          label="I speak"
          options={LANGUAGES}
          picked={answers.languages}
          onChange={(languages) => {
            update({ languages })
          }}
        />
        <ChipSet
          label="I’m learning"
          options={LANGUAGES}
          picked={answers.learning}
          onChange={(learning) => {
            update({ learning })
          }}
        />
      </section>

      <section className="stack stack--tight">
        <h2 className="subtitle" id="newcomer-label">
          New to {city.name}?
        </h2>
        <ChoiceList
          name="newcomer"
          labelledBy="newcomer-label"
          choices={NEWCOMER}
          value={answers.newcomer === null ? null : answers.newcomer ? 'yes' : 'no'}
          onChange={(value) => {
            update({ newcomer: value === 'yes' })
          }}
        />
      </section>

      <section className="stack stack--tight">
        <h2 className="subtitle">Accessibility</h2>
        <ChipSet
          label="Only show or favour events with"
          options={ACCESS_NEEDS}
          picked={answers.accessNeeds}
          onChange={(accessNeeds) => {
            update({ accessNeeds })
          }}
        />
        <p className="small small--muted">
          Private. Used only to rank and filter events, and never assumed: an event that doesn’t say
          is labelled “Accessibility not listed”.
        </p>
      </section>

      <div className="stack stack--tight">
        {failed && (
          <p className="field-error" role="alert">
            We couldn’t save your answers. Check your connection and try again.
          </p>
        )}
        <button
          type="button"
          className="btn btn--ink btn--fit"
          disabled={saving}
          onClick={() => {
            void onSave()
          }}
        >
          <span>{saving ? 'Saving…' : 'Save'}</span>
          <ArrowIcon direction="right" />
        </button>
      </div>
    </div>
  )
}
