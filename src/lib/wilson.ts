import type { WilsonInterval } from '../types'

const Z_95 = 1.959963984540054

export function wilsonInterval(successes: number, n: number, z = Z_95): WilsonInterval {
  if (n <= 0) {
    return { low: 0, high: 1, n, successes }
  }
  const p = successes / n
  const z2 = z * z
  const denom = 1 + z2 / n
  const center = (p + z2 / (2 * n)) / denom
  const margin = (z * Math.sqrt((p * (1 - p)) / n + z2 / (4 * n * n))) / denom
  return {
    low: Math.max(0, center - margin),
    high: Math.min(1, center + margin),
    n,
    successes,
  }
}
