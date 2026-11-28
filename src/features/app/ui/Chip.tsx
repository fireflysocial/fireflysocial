import type { ReactNode } from 'react'

interface ChipProps {
  pressed: boolean
  onToggle: () => void
  /** Can't be picked right now (a full list); a picked chip is never disabled. */
  disabled?: boolean
  children: ReactNode
}

/** A square toggle chip (DESIGN.md "Chips"): picked is a solid Dusk block. */
export function Chip({ pressed, onToggle, disabled = false, children }: ChipProps) {
  return (
    <button
      type="button"
      className="a-chip"
      aria-pressed={pressed}
      disabled={disabled}
      onClick={onToggle}
    >
      {children}
    </button>
  )
}
