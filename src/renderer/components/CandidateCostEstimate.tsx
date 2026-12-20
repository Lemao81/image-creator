import type { JSX } from 'react'
import { formatCostTotal } from '@/utils/cost-estimate-helpers'

type CandidateCostEstimateProps = {
  total: number
}

export function CandidateCostEstimate({ total }: CandidateCostEstimateProps): JSX.Element {
  return <p className="shrink-0 text-sm">{formatCostTotal(total)}</p>
}
