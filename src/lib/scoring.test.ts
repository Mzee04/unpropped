import { describe, expect, it } from 'vitest'
import { controlResult, demoResult } from './replay'
import { perfectAttempts, scoreAttempts } from './scoring'
import { wilsonInterval } from './wilson'

describe('gap math and uncertainty', () => {
  it('computes a Wilson 95% interval for 2/6', () => {
    const interval = wilsonInterval(2, 6)
    expect(interval.n).toBe(6)
    expect(interval.successes).toBe(2)
    expect(interval.low).toBeGreaterThan(0.09)
    expect(interval.low).toBeLessThan(0.12)
    expect(interval.high).toBeGreaterThan(0.68)
    expect(interval.high).toBeLessThan(0.72)
  })

  it('computes a wide Wilson 95% interval for a 1/1 assisted baseline', () => {
    const interval = wilsonInterval(1, 1)
    expect(interval.low).toBeGreaterThan(0.2)
    expect(interval.low).toBeLessThan(0.22)
    expect(interval.high).toBeCloseTo(1, 9)
    const result = demoResult()
    expect(result.assistedWilson.n).toBe(1)
    expect(result.assistedWilson.successes).toBe(1)
  })

  it('covers the whole concept rather than a single stage', () => {
    const result = demoResult()
    expect(result.unassistedTotal).toBe(6)
    expect(result.wilson.n).toBe(6)
    expect(result.wilson.successes).toBe(result.unassistedCorrect)
  })

  it('reports the seeded replay gap as assisted 100% versus unassisted 2/6', () => {
    const result = demoResult()
    expect(result.assistedAccuracy).toBe(1)
    expect(result.unassistedCorrect).toBe(2)
    expect(result.unassistedAccuracy).toBeCloseTo(2 / 6)
    expect(result.gap).toBeCloseTo(1 - 2 / 6)
    expect(result.ledger[1].observedDrop).toBeCloseTo(0)
    expect(result.ledger[2].observedDrop).toBeCloseTo(1)
  })

  it('does not open a gap for the control student', () => {
    const result = controlResult('linear')
    expect(result.assistedAccuracy).toBe(1)
    expect(result.unassistedCorrect).toBe(6)
    expect(result.gap).toBe(0)
    expect(scoreAttempts('percent', perfectAttempts('percent')).gap).toBe(0)
  })
})
