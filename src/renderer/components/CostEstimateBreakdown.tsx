import type { JSX } from 'react'
import { formatTokenCost } from '@/utils/cost-estimate-helpers'
import type { CostEstimate, TokenKind } from '~/types'

const tokenKinds: TokenKind[] = ['textInput', 'imageInput', 'imageOutput']

type CostEstimateBreakdownProps = {
  estimate: CostEstimate
}

export function CostEstimateBreakdown({ estimate }: CostEstimateBreakdownProps): JSX.Element {
  return (
    <div className="flex flex-col gap-1">
      {tokenKinds.map((k) => (
        <p key={k}>{formatTokenCost(k, estimate.breakdown[k])}</p>
      ))}
      <p>Prices as of {estimate.pricesCheckedOn}</p>
    </div>
  )
}
