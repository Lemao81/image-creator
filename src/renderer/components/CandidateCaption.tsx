import type { JSX } from 'react'
import { CandidateCostEstimate } from '@/components/CandidateCostEstimate'
import { MissingCostEstimateHint } from '@/components/MissingCostEstimateHint'
import { Button } from '@/components/ui/button'
import type { CostEstimateResult } from '~/types'

type CandidateCaptionProps = {
  prompt: string
  costEstimate: CostEstimateResult
  onUsePrompt: (prompt: string) => void
}

export function CandidateCaption({
  prompt,
  costEstimate,
  onUsePrompt,
}: CandidateCaptionProps): JSX.Element {
  return (
    <div className="flex items-center gap-2">
      <p className="text-sm text-muted-foreground">{prompt}</p>
      {costEstimate.ok ? (
        <CandidateCostEstimate estimate={costEstimate.estimate} />
      ) : (
        <MissingCostEstimateHint missing={costEstimate} />
      )}
      <Button variant="outline" size="sm" onClick={() => onUsePrompt(prompt)}>
        Use this prompt
      </Button>
    </div>
  )
}
