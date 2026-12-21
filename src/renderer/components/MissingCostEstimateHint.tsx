import type { JSX } from 'react'
import { formatMissingCostEstimate } from '@/utils/cost-estimate-helpers'
import type { MissingCostEstimate } from '~/types'

type MissingCostEstimateHintProps = {
  missing: MissingCostEstimate
}

export function MissingCostEstimateHint({ missing }: MissingCostEstimateHintProps): JSX.Element {
  return <p className="text-sm text-muted-foreground">{formatMissingCostEstimate(missing)}</p>
}
