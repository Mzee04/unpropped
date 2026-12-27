export function gcd(a: number, b: number): number {
  let x = Math.abs(a)
  let y = Math.abs(b)
  while (y !== 0) {
    const t = y
    y = x % y
    x = t
  }
  return x || 1
}

export function simplifyFraction(numerator: number, denominator: number): {
  numerator: number
  denominator: number
} {
  if (denominator === 0) {
    throw new Error('Denominator cannot be zero')
  }
  const sign = denominator < 0 ? -1 : 1
  const g = gcd(numerator, denominator)
  return {
    numerator: (sign * numerator) / g,
    denominator: (sign * denominator) / g,
  }
}

export function addFractions(
  a: number,
  b: number,
  c: number,
  d: number,
): { numerator: number; denominator: number; value: number; display: string } {
  const simplified = simplifyFraction(a * d + c * b, b * d)
  return {
    ...simplified,
    value: simplified.numerator / simplified.denominator,
    display: `${simplified.numerator}/${simplified.denominator}`,
  }
}

export function solveLinear(a: number, b: number, c: number): number {
  return (c - b) / a
}

export function percentIncrease(original: number, percent: number): number {
  return original * (1 + percent / 100)
}

export function nearlyEqual(a: number, b: number, tolerance = 1e-9): boolean {
  return Math.abs(a - b) <= tolerance
}
