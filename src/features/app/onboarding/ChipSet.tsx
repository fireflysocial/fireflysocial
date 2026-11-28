import { toggleUpTo } from '../../../lib/onboarding.ts'
import { Chip } from '../ui/Chip.tsx'

interface ChipSetProps<T extends string> {
  /** Names the group for screen readers, and is shown above it unless `hideLabel`. */
  label: string
  hideLabel?: boolean
  options: readonly { id: T; label: string }[]
  picked: readonly T[]
  onChange: (picked: T[]) => void
  /** The most that can be picked; the rest wait until one is un-picked. */
  max?: number
}

/** Tap any: a group of toggle chips. */
export function ChipSet<T extends string>({
  label,
  hideLabel = false,
  options,
  picked,
  onChange,
  max = Infinity,
}: ChipSetProps<T>) {
  const full = picked.length >= max
  return (
    <div className="a-chips" role="group" aria-label={label}>
      {!hideLabel && <h2 className="a-chips__label">{label}</h2>}
      {options.map((option) => {
        const pressed = picked.includes(option.id)
        return (
          <Chip
            key={option.id}
            pressed={pressed}
            disabled={full && !pressed}
            onToggle={() => {
              onChange(toggleUpTo(picked, option.id, max))
            }}
          >
            {option.label}
          </Chip>
        )
      })}
    </div>
  )
}
