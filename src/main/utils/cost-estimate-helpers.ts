import { modelPrices, modelPricesCheckedOn } from '#/constants'
import type { ResponseUsage, TokenUsage } from '#/types'
import type { CostEstimateResult, TokenCost } from '~/types'

function tokenCost(tokens: number, pricePerMillion: number): TokenCost {
  return {
    tokens,
    pricePerMillion,
    amount: (tokens * pricePerMillion) / 1_000_000,
  }
}

export function tokenUsage(usage: ResponseUsage | null | undefined): TokenUsage | undefined {
  const textInput = usage?.input_tokens_details?.text_tokens
  const imageInput = usage?.input_tokens_details?.image_tokens
  const imageOutput = usage?.output_tokens
  if (
    typeof textInput !== 'number' ||
    typeof imageInput !== 'number' ||
    typeof imageOutput !== 'number'
  ) {
    return undefined
  }

  return {
    textInput,
    imageInput,
    imageOutput,
  }
}

export function estimateCost(model: string, usage: TokenUsage | undefined): CostEstimateResult {
  if (!usage) {
    return { ok: false, reason: 'no-token-usage' }
  }

  const prices = modelPrices.get(model)
  if (!prices) {
    return {
      ok: false,
      reason: 'no-model-prices',
      model,
    }
  }

  const breakdown = {
    textInput: tokenCost(usage.textInput, prices.textInput),
    imageInput: tokenCost(usage.imageInput, prices.imageInput),
    imageOutput: tokenCost(usage.imageOutput, prices.imageOutput),
  }

  const total = Object.values(breakdown).reduce((s, c) => s + c.amount, 0)

  return {
    ok: true,
    estimate: {
      total,
      breakdown,
      pricesCheckedOn: modelPricesCheckedOn,
    },
  }
}
