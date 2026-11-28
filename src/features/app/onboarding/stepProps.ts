import type { Draft } from '../../../lib/onboarding.ts'

export interface StepProps {
  draft: Draft
  update: (change: Partial<Draft>) => void
}
