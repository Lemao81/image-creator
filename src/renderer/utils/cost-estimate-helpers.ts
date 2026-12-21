import type { MissingCostEstimate, TokenCost, TokenKind } from '~/types'

const tokenKindLabels: Record<TokenKind, string> = {
  textInput: 'Text input',
  imageInput: 'Image input',
  imageOutput: 'Image output',
}

function isBelowSmallestAmount(amount: number): boolean {
  return amount > 0 && amount < 0.0005
}

function formatAmount(amount: number): string {
  if (isBelowSmallestAmount(amount)) {
    return '< $0.001'
  }

  return `$${amount.toFixed(3)}`
}

export function formatCostEstimateTotal(total: number): string {
  if (isBelowSmallestAmount(total)) {
    return formatAmount(total)
  }

  return `≈ ${formatAmount(total)}`
}

export function formatTokenCost(kind: TokenKind, cost: TokenCost): string {
  const tokens = cost.tokens.toLocaleString('en-US')

  return `${tokenKindLabels[kind]}: ${tokens} tokens × $${cost.pricePerMillion} / 1M = ${formatAmount(cost.amount)}`
}

export function formatMissingCostEstimate(missing: MissingCostEstimate): string {
  const reason =
    missing.reason === 'no-token-usage'
      ? 'no token usage reported'
      : `no prices for ${missing.model}`

  return `No cost estimate (${reason})`
}
