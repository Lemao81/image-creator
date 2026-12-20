export function formatCostTotal(total: number): string {
  if (total > 0 && total < 0.0005) {
    return '< $0.001'
  }

  return `≈ $${total.toFixed(3)}`
}
