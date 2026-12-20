import type { JSX } from 'react'
import { CostEstimateBreakdown } from '@/components/CostEstimateBreakdown'
import { Tooltip, TooltipContent, TooltipTrigger } from '@/components/ui/tooltip'
import { formatCostTotal } from '@/utils/cost-estimate-helpers'
import type { CostEstimate } from '~/types'

type CandidateCostEstimateProps = {
  estimate: CostEstimate
}

export function CandidateCostEstimate({ estimate }: CandidateCostEstimateProps): JSX.Element {
  return (
    <Tooltip>
      <TooltipTrigger className="shrink-0 text-sm">
        {formatCostTotal(estimate.total)}
      </TooltipTrigger>
      <TooltipContent>
        <CostEstimateBreakdown estimate={estimate} />
      </TooltipContent>
    </Tooltip>
  )
}
