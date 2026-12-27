import type { Item } from '../types'
import { nearlyEqual } from './math'

const DECIMAL_TOLERANCE = 0.002

export function normalizeRaw(raw: string): string {
  return raw.trim().replace(/\s+/g, ' ')
}

function stripEquationPrefix(value: string): string {
  return value.replace(/^x\s*=\s*/i, '')
}

function parseFraction(value: string): number | null {
  const match = value.match(/^(-?\d+)\s*\/\s*(-?\d+)$/)
  if (!match) return null
  const numerator = Number(match[1])
  const denominator = Number(match[2])
  if (!Number.isFinite(numerator) || !Number.isFinite(denominator) || denominator === 0) {
    return null
  }
  return numerator / denominator
}

function parseMixed(value: string): number | null {
  const match = value.match(/^(-?\d+)\s+(\d+)\s*\/\s*(\d+)$/)
  if (!match) return null
  const whole = Number(match[1])
  const numerator = Number(match[2])
  const denominator = Number(match[3])
  if (denominator === 0) return null
  const sign = whole < 0 ? -1 : 1
  return whole + sign * (numerator / denominator)
}

function parsePercent(value: string): number | null {
  const match = value.match(/^(-?\d+(?:\.\d+)?)\s*%$/)
  if (!match) return null
  return Number(match[1]) / 100
}

function parsePlainNumber(value: string): number | null {
  if (!/^-?\d+(?:\.\d+)?$/.test(value)) return null
  const parsed = Number(value)
  return Number.isFinite(parsed) ? parsed : null
}

export function parseNumericAnswer(raw: string, item: Item): number | null {
  const normalized = stripEquationPrefix(normalizeRaw(raw)).replace(/,/g, '')
  if (!normalized) return null

  const fraction = parseFraction(normalized)
  if (fraction !== null) return fraction

  const mixed = parseMixed(normalized)
  if (mixed !== null) return mixed

  const percent = parsePercent(normalized)
  if (percent !== null) {
    return item.answer.kind === 'fraction' ? percent : null
  }

  return parsePlainNumber(normalized)
}

export function gradeItem(item: Item, raw: string): boolean {
  if (item.stage === 'assisted' && item.choices) {
    return normalizeRaw(raw) === item.answer.display
  }

  const parsed = parseNumericAnswer(raw, item)
  if (parsed === null) return false

  if (item.answer.kind === 'fraction' && item.answer.numerator && item.answer.denominator) {
    const exact = item.answer.numerator / item.answer.denominator
    if (nearlyEqual(parsed, exact, 1e-12)) return true
    return Math.abs(parsed - exact) <= DECIMAL_TOLERANCE
  }

  return nearlyEqual(parsed, item.answer.value, 1e-9) || Math.abs(parsed - item.answer.value) <= 1e-6
}

export function equivalentForms(item: Item): string[] {
  const forms = [item.answer.display, ` ${item.answer.display} `]
  if (item.answer.kind === 'fraction' && item.answer.numerator && item.answer.denominator) {
    const { numerator, denominator, value } = item.answer
    forms.push(`${numerator * 2}/${denominator * 2}`)
    forms.push(String(Number(value.toFixed(4))))
    forms.push(`${Number((value * 100).toFixed(2))}%`)
    if (Number.isInteger(value * 100) || nearlyEqual(value, 0.5) || nearlyEqual(value, 0.75) || nearlyEqual(value, 0.25)) {
      forms.push(String(value))
      forms.push(`${value * 100}%`)
    }
  } else {
    forms.push(`${item.answer.display}.0`)
    forms.push(`x = ${item.answer.display}`)
    forms.push(`x=${item.answer.display}`)
  }
  return forms
}
