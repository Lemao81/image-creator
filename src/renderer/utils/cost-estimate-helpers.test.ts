import { expect, test } from 'vitest'
import {
  formatCostEstimateTotal,
  formatMissingCostEstimate,
  formatTokenCost,
} from './cost-estimate-helpers'

for (const [name, total, text] of [
  ['total rounds to three decimals', 0.0417, '≈ $0.042'],
  ['short total keeps three decimals', 0.13, '≈ $0.130'],
  ['half of the smallest amount rounds up', 0.0005, '≈ $0.001'],
  ['total below half shows less than', 0.00049, '< $0.001'],
  ['zero total shows zero', 0, '≈ $0.000'],
] as const) {
  test(name, () => {
    expect(formatCostEstimateTotal(total)).toBe(text)
  })
}

test('token cost shows tokens, price and amount', () => {
  const cost = {
    tokens: 1200,
    pricePerMillion: 5,
    amount: 0.006,
  }

  expect(formatTokenCost('textInput', cost)).toBe('Text input: 1,200 tokens × $5 / 1M = $0.006')
})

test('tiny token cost shows less than', () => {
  const cost = {
    tokens: 20,
    pricePerMillion: 5,
    amount: 0.0001,
  }

  expect(formatTokenCost('textInput', cost)).toBe('Text input: 20 tokens × $5 / 1M = < $0.001')
})

test('missing token usage names the reason', () => {
  expect(formatMissingCostEstimate({ ok: false, reason: 'no-token-usage' })).toBe(
    'No cost estimate (no token usage reported)',
  )
})

test('missing prices name the model', () => {
  const missing = {
    ok: false,
    reason: 'no-model-prices',
    model: 'gpt-image-3',
  } as const

  expect(formatMissingCostEstimate(missing)).toBe('No cost estimate (no prices for gpt-image-3)')
})
