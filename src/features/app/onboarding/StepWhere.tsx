import { formatPrice } from '../../../lib/price.ts'
import type { BudgetId } from '../../../lib/profile.ts'
import { useAppState } from '../appState.ts'
import { AnswerRows } from './AnswerRows.tsx'
import { ChipSet } from './ChipSet.tsx'
import type { StepProps } from './stepProps.ts'

/**
 * Where the person would happily go, picked from the city's neighbourhoods (never GPS, never a
 * distance: CLAUDE.md §8.1), and the budget, free or low cost by default (v3 #16).
 */
export function StepWhere({ draft, update }: StepProps) {
  const { city } = useAppState()
  const budgets: { id: BudgetId; label: string }[] = [
    { id: 'free', label: 'Free only' },
    { id: 'low', label: `Under ${formatPrice(city.lowCostCap, city.currency, city.locale)}` },
    { id: 'any', label: 'Any price' },
  ]
  return (
    <div className="ob-parts">
      <ChipSet
        label="Neighbourhoods"
        options={city.neighbourhoods.map((name) => ({ id: name, label: name }))}
        picked={draft.neighbourhoods}
        onChange={(neighbourhoods) => {
          update({ neighbourhoods })
        }}
      />
      <div className="ob-part">
        <h2 className="a-chips__label" id="budget-label">
          Usual spend on an event
        </h2>
        <AnswerRows
          name="budget"
          labelledBy="budget-label"
          answers={budgets}
          value={draft.budget}
          onChange={(budget) => {
            update({ budget })
          }}
        />
      </div>
    </div>
  )
}
