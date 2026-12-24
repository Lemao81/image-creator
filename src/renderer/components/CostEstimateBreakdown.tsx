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
      {tokenKinds.map((kind) => (
        <p key={kind}>{formatTokenCost(kind, estimate.breakdown[kind])}</p>
      ))}
      <p>Prices as of {estimate.pricesCheckedOn}</p>
    </div>
  )
}
