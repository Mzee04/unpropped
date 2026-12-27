export function formatPct(value: number, digits = 0): string {
  return `${(value * 100).toFixed(digits)}%`
}

export function formatGap(gap: number): string {
  const points = gap * 100
  const sign = points > 0 ? '+' : ''
  return `${sign}${points.toFixed(0)} pp`
}

export function formatCount(correct: number, total: number): string {
  return `${correct}/${total}`
}
