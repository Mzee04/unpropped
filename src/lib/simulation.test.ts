import { describe, expect, it } from 'vitest'
import { DEFAULT_SEED, runSimulation } from './simulation'

describe('1,000-student simulation', () => {
  const result = runSimulation(DEFAULT_SEED)

  it('is seeded and reproducible', () => {
    const again = runSimulation(DEFAULT_SEED)
    expect(again.summaries).toEqual(result.summaries)
    expect(again.students[0]).toEqual(result.students[0])
    const other = runSimulation(DEFAULT_SEED + 1)
    expect(other.summaries).not.toEqual(result.summaries)
  })

  it('simulates 1,000 students across four archetypes', () => {
    expect(result.studentCount).toBe(1000)
    expect(result.summaries).toHaveLength(4)
    for (const summary of result.summaries) {
      expect(summary.n).toBe(250)
    }
  })

  it('keeps the Understands control gap small', () => {
    const understands = result.summaries.find((row) => row.id === 'understands')
    expect(understands).toBeDefined()
    expect(understands!.meanGap).toBeLessThan(0.08)
    expect(result.understandsFalseGapRate).toBeLessThan(0.08)
  })

  it('drops Guesses from about 25% assisted to near 0% on free-entry Stage 1', () => {
    const guesses = result.summaries.find((row) => row.id === 'guesses')
    expect(guesses).toBeDefined()
    expect(guesses!.meanAssisted).toBeGreaterThan(0.18)
    expect(guesses!.meanAssisted).toBeLessThan(0.32)
    expect(guesses!.meanStage1).toBeLessThan(0.08)
  })

  it('shows sharp observed drops for Leans on Supports after later removals', () => {
    const leans = result.summaries.find((row) => row.id === 'leans')
    expect(leans).toBeDefined()
    expect(leans!.meanAssisted).toBeGreaterThan(0.9)
    expect(leans!.observedDrop2).toBeGreaterThan(0.25)
    expect(leans!.meanStage3).toBeLessThan(leans!.meanStage1)
  })
})
