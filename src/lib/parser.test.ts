import { describe, expect, it } from 'vitest'
import { itemById } from '../data/items'
import { gradeItem, isReadableAnswer, parseNumericAnswer } from './parser'

describe('answer parser formats', () => {
  it('accepts decimals without a leading zero', () => {
    expect(gradeItem(itemById('fr-s1a'), '.875')).toBe(true) // 7/8
    expect(gradeItem(itemById('fr-s1b'), '.7')).toBe(true) // 7/10
    expect(gradeItem(itemById('fr-s2a'), '.44')).toBe(true) // 4/9 = 0.444...
    expect(parseNumericAnswer('-.25', itemById('fr-s1b'))).toBe(-0.25)
  })

  it('accepts trailing dots and currency signs on whole-number items', () => {
    expect(gradeItem(itemById('ln-s1b'), '6.')).toBe(true)
    expect(gradeItem(itemById('ln-s3b'), '7.')).toBe(true)
    expect(gradeItem(itemById('pc-s2b'), '$138')).toBe(true)
    expect(gradeItem(itemById('pc-s2b'), '138')).toBe(true)
    expect(gradeItem(itemById('pc-s2b'), '$138.00')).toBe(true)
    expect(gradeItem(itemById('ln-assisted'), '5')).toBe(true)
  })

  it('accepts a trailing percent sign as decoration on whole-number items', () => {
    expect(gradeItem(itemById('ln-s1b'), '6%')).toBe(true)
    expect(gradeItem(itemById('pc-s2b'), '138%')).toBe(true)
    // On fraction items a percent is still a percent.
    expect(gradeItem(itemById('fr-s1b'), '70%')).toBe(true)
    expect(gradeItem(itemById('fr-s1b'), '7%')).toBe(false)
  })

  it('accepts unicode fractions', () => {
    expect(parseNumericAnswer('½', itemById('fr-s1b'))).toBeCloseTo(0.5, 12)
    expect(gradeItem(itemById('fr-s1b'), '½')).toBe(false)
    expect(gradeItem(itemById('fr-s1a'), '⅞')).toBe(true)
    expect(gradeItem(itemById('fr-s2b'), '⅝')).toBe(true)
    expect(parseNumericAnswer('⅚', itemById('fr-s3b'))).toBeCloseTo(5 / 6, 12)
    const cases: [string, number][] = [
      ['¼', 0.25],
      ['¾', 0.75],
      ['⅓', 1 / 3],
      ['⅔', 2 / 3],
      ['⅕', 0.2],
      ['⅖', 0.4],
      ['⅗', 0.6],
      ['⅘', 0.8],
      ['⅙', 1 / 6],
      ['⅛', 0.125],
      ['⅜', 0.375],
      ['1½', 1.5],
    ]
    for (const [raw, value] of cases) {
      expect(parseNumericAnswer(raw, itemById('fr-s1b')), raw).toBeCloseTo(value, 12)
    }
    expect(gradeItem(itemById('fr-s1b'), '⅓')).toBe(false)
  })

  it('accepts two-decimal rounding within 0.006 and rejects near misses', () => {
    const elevenTwelfths = itemById('fr-s3a')
    const fiveNinths = itemById('fr-s3b')
    expect(elevenTwelfths.answer.display).toBe('11/12')
    expect(fiveNinths.answer.display).toBe('5/9')
    expect(gradeItem(elevenTwelfths, '0.92')).toBe(true)
    expect(gradeItem(elevenTwelfths, '.92')).toBe(true)
    expect(gradeItem(fiveNinths, '0.56')).toBe(true)
    expect(gradeItem(fiveNinths, '.56')).toBe(true)
    expect(gradeItem(elevenTwelfths, '0.90')).toBe(false)
    expect(gradeItem(fiveNinths, '0.50')).toBe(false)
    expect(gradeItem(elevenTwelfths, '0.93')).toBe(false)
  })

  it('scores the Claude review run of correct decimal answers 6/6', () => {
    const run: [string, string][] = [
      ['fr-s1a', '.875'],
      ['fr-s1b', '.7'],
      ['fr-s2a', '4/9'],
      ['fr-s2b', '.625'],
      ['fr-s3a', '0.92'],
      ['fr-s3b', '0.56'],
    ]
    for (const [id, raw] of run) {
      expect(gradeItem(itemById(id), raw), `${id} ${raw}`).toBe(true)
    }
  })

  it('flags unparseable input as unreadable instead of a wrong answer', () => {
    const item = itemById('fr-s1b')
    for (const raw of ['abc', 'one half', '1/0', '3/', '.', '--2', '1/2/3']) {
      expect(isReadableAnswer(item, raw), raw).toBe(false)
    }
    for (const raw of ['.5', '½', '1/2', '50%', '0.50']) {
      expect(isReadableAnswer(item, raw), raw).toBe(true)
    }
    expect(isReadableAnswer(itemById('pc-s2b'), '$138')).toBe(true)
    expect(isReadableAnswer(itemById('ln-s1b'), '6.')).toBe(true)
    expect(isReadableAnswer(itemById('ln-s1b'), 'six')).toBe(false)
  })
})
