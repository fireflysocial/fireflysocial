import { ArrowIcon } from '../../../components/ArrowIcon.tsx'

export interface Answer<T extends string> {
  id: T
  label: string
  hint?: string
}

interface AnswerRowsProps<T extends string> {
  /** Radio group name, unique on the page. */
  name: string
  answers: readonly Answer<T>[]
  value: T | null
  onChange: (value: T) => void
  /** The id of the element that asks the question. */
  labelledBy?: string
}

/**
 * Pick one, as full-width rows: the answer in Ink with a quiet arrow, which becomes a Dusk dot on
 * the chosen row. Choosing writes the answer into the sentence above, which is the confirmation.
 */
export function AnswerRows<T extends string>({
  name,
  answers,
  value,
  onChange,
  labelledBy = 'step-prompt',
}: AnswerRowsProps<T>) {
  return (
    <fieldset className="ob-rows" aria-labelledby={labelledBy}>
      {answers.map((answer) => (
        <label key={answer.id} className="ob-row">
          <input
            type="radio"
            name={name}
            value={answer.id}
            checked={value === answer.id}
            onChange={() => {
              onChange(answer.id)
            }}
          />
          <span className="ob-row__text">
            <span>{answer.label}</span>
            {answer.hint && <span className="ob-row__hint">{answer.hint}</span>}
          </span>
          <span className="ob-row__pick" aria-hidden="true">
            <ArrowIcon direction="right" />
          </span>
        </label>
      ))}
    </fieldset>
  )
}
