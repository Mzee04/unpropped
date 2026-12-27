import { describe, expect, it } from 'vitest'
import { addFractions, nearlyEqual, percentIncrease, solveLinear } from '../lib/math'
import { equivalentForms, gradeItem } from '../lib/parser'
import { CONCEPTS, ITEMS, itemsForConcept } from './items'

describe('authored item bank', () => {
  it('contains 21 items: 3 concepts times 1 assisted plus 6 unassisted', () => {
    expect(ITEMS).toHaveLength(21)
    for (const concept of CONCEPTS) {
      const items = itemsForConcept(concept.id)
      expect(items).toHaveLength(7)
      expect(items.filter((item) => item.stage === 'assisted')).toHaveLength(1)
      expect(items.filter((item) => item.stage !== 'assisted')).toHaveLength(6)
    }
  })

  it('keeps skill and step count matched within each concept', () => {
    for (const concept of CONCEPTS) {
      for (const item of itemsForConcept(concept.id)) {
        expect(item.skill).toBe(concept.skill)
        expect(item.stepCount).toBe(concept.stepCount)
      }
    }
  })

  it('verifies every fraction answer from the authored operands', () => {
    const expected = [
      ['fr-assisted', 2, 3, 1, 6, '5/6'],
      ['fr-s1a', 3, 4, 1, 8, '7/8'],
      ['fr-s1b', 3, 5, 1, 10, '7/10'],
      ['fr-s2a', 1, 3, 1, 9, '4/9'],
      ['fr-s2b', 3, 8, 1, 4, '5/8'],
      ['fr-s3a', 5, 6, 1, 12, '11/12'],
      ['fr-s3b', 2, 9, 1, 3, '5/9'],
    ] as const

    for (const [id, a, b, c, d, display] of expected) {
      const item = ITEMS.find((entry) => entry.id === id)
      const sum = addFractions(a, b, c, d)
      expect(item?.answer.display).toBe(display)
      expect(sum.display).toBe(display)
      expect(item?.prompt).toContain(`${a}/${b} + ${c}/${d}`)
    }
  })

  it('verifies every linear equation answer', () => {
    const expected = [
      ['ln-assisted', 3, 5, 20, 5],
      ['ln-s1a', 4, 7, 19, 3],
      ['ln-s1b', 2, 9, 21, 6],
      ['ln-s2a', 5, 3, 23, 4],
      ['ln-s2b', 3, 8, 32, 8],
      ['ln-s3a', 4, 6, 42, 9],
      ['ln-s3b', 2, 11, 25, 7],
    ] as const

    for (const [id, a, b, c, x] of expected) {
      const item = ITEMS.find((entry) => entry.id === id)
      expect(solveLinear(a, b, c)).toBe(x)
      expect(item?.answer.value).toBe(x)
      expect(item?.prompt).toContain(`${a}x + ${b} = ${c}`)
    }
  })

  it('verifies every percent-change answer', () => {
    const expected = [
      ['pc-assisted', 40, 15, 46],
      ['pc-s1a', 80, 25, 100],
      ['pc-s1b', 50, 20, 60],
      ['pc-s2a', 60, 10, 66],
      ['pc-s2b', 120, 15, 138],
      ['pc-s3a', 200, 5, 210],
      ['pc-s3b', 90, 30, 117],
    ] as const

    for (const [id, original, percent, next] of expected) {
      const item = ITEMS.find((entry) => entry.id === id)
      expect(percentIncrease(original, percent)).toBe(next)
      expect(item?.answer.value).toBe(next)
    }
  })

  it('gives every linear equation item a distinct answer so one repeated guess scores at most once', () => {
    const answers = itemsForConcept('linear').map((item) => item.answer.value)
    expect(new Set(answers).size).toBe(answers.length)
    const unassisted = itemsForConcept('linear').filter((item) => item.stage !== 'assisted')
    for (const guess of ['6', '5', '3', '4']) {
      const hits = unassisted.filter((item) => gradeItem(item, guess)).length
      expect(hits, `typing ${guess} every time`).toBeLessThanOrEqual(1)
    }
  })

  it('grades every item correct on the keyed answer and equivalent forms', () => {
    for (const item of ITEMS) {
      if (item.stage === 'assisted') {
        expect(gradeItem(item, item.answer.display)).toBe(true)
        expect(gradeItem(item, ` ${item.answer.display} `)).toBe(true)
        expect(gradeItem(item, 'not-the-choice')).toBe(false)
        continue
      }

      for (const form of equivalentForms(item)) {
        expect(gradeItem(item, form), `${item.id} should accept ${form}`).toBe(true)
      }
      expect(gradeItem(item, '999')).toBe(false)
    }
  })

  it('accepts 7/10, 0.7, and 70% as equivalent fraction forms', () => {
    const item = ITEMS.find((entry) => entry.id === 'fr-s1b')
    expect(item).toBeDefined()
    if (!item) return
    expect(gradeItem(item, '7/10')).toBe(true)
    expect(gradeItem(item, '0.7')).toBe(true)
    expect(gradeItem(item, '.7')).toBe(true)
    expect(gradeItem(item, '70%')).toBe(true)
    expect(gradeItem(item, '14/20')).toBe(true)
    expect(gradeItem(item, '1/2')).toBe(false)
    expect(nearlyEqual(item.answer.value, 0.7)).toBe(true)
  })

  it('gives every concept six distinct unassisted answers, so any constant guess scores at most 1/6', () => {
    for (const concept of CONCEPTS) {
      const unassisted = itemsForConcept(concept.id).filter((item) => item.stage !== 'assisted')
      expect(unassisted).toHaveLength(6)
      const values = unassisted.map((item) => item.answer.value)
      expect(new Set(values.map((value) => value.toFixed(9))).size, concept.id).toBe(6)
      // Typing each keyed answer (or a common constant) for all six items scores at most once.
      const guesses = [...unassisted.map((item) => item.answer.display), '1/2', '0.5', '½', '6', '5']
      for (const guess of guesses) {
        const hits = unassisted.filter((item) => gradeItem(item, guess)).length
        expect(hits, `${concept.id}: typing ${guess} every time`).toBeLessThanOrEqual(1)
      }
    }
  })
})
