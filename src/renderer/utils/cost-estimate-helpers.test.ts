import { expect, test } from 'vitest'
import { formatCostTotal } from './cost-estimate-helpers'

for (const [name, total, text] of [
  ['total rounds to three decimals', 0.0417, '≈ $0.042'],
  ['short total keeps three decimals', 0.13, '≈ $0.130'],
  ['half of the smallest amount rounds up', 0.0005, '≈ $0.001'],
  ['total below half shows less than', 0.00049, '< $0.001'],
  ['zero total shows zero', 0, '≈ $0.000'],
] as const) {
  test(name, () => {
    expect(formatCostTotal(total)).toBe(text)
  })
}
