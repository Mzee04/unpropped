import type { Item } from '../types'
import { nearlyEqual } from './math'

/**
 * Rounding policy: a decimal answer is accepted when it is within 0.006 of the
 * exact value. That covers values rounded or truncated to two decimal places
 * (for example 0.92 for 11/12 = 0.9166..., and 0.56 for 5/9 = 0.5555...),
 * while near misses such as 0.90 for 11/12 or 0.50 for 5/9 are marked wrong.
 */
export const DECIMAL_TOLERANCE = 0.006

export const ROUNDING_HINT =
  'Fractions (3/4, ½), decimals (.875, 0.75), and percents (75%) are accepted. Decimals may be rounded to two places, e.g. 0.92 for 11/12.'

const UNICODE_FRACTIONS: Record<string, [number, number]> = {
  '½': [1, 2],
  '¼': [1, 4],
  '¾': [3, 4],
  '⅓': [1, 3],
  '⅔': [2, 3],
  '⅕': [1, 5],
  '⅖': [2, 5],
  '⅗': [3, 5],
  '⅘': [4, 5],
  '⅙': [1, 6],
  '⅚': [5, 6],
  '⅛': [1, 8],
  '⅜': [3, 8],
  '⅝': [5, 8],
  '⅞': [7, 8],
}

const UNICODE_FRACTION_CHARS = Object.keys(UNICODE_FRACTIONS).join('')

// Integer, decimal, leading-dot decimal (.875), or trailing-dot decimal (5.)
const NUMBER = String.raw`(?:\d+(?:\.\d*)?|\.\d+)`

export function normalizeRaw(raw: string): string {
  return raw.trim().replace(/\s+/g, ' ')
}

function stripDecorations(value: string): string {
  let out = value.replace(/^x\s*=\s*/i, '')
  // Currency symbols: $138, -$5
  out = out.replace(/^(-?)\s*[$€£₦]\s*/, '$1')
  // Thousands separators: 1,200
  out = out.replace(/(\d),(?=\d{3}(?:\D|$))/g, '$1')
  // Unicode minus
  out = out.replace(/^−/, '-')
  return out.trim()
}

function parseFraction(value: string): number | null {
  const match = value.match(new RegExp(`^(-?)(${NUMBER})\\s*\\/\\s*(-?)(${NUMBER})$`))
  if (!match) return null
  const numerator = Number(match[2]) * (match[1] === '-' ? -1 : 1)
  const denominator = Number(match[4]) * (match[3] === '-' ? -1 : 1)
  if (!Number.isFinite(numerator) || !Number.isFinite(denominator) || denominator === 0) {
    return null
  }
  return numerator / denominator
}

function parseMixed(value: string): number | null {
  const match = value.match(new RegExp(`^(-?\\d+)\\s+(${NUMBER})\\s*\\/\\s*(${NUMBER})$`))
  if (!match) return null
  const whole = Number(match[1])
  const numerator = Number(match[2])
  const denominator = Number(match[3])
  if (denominator === 0) return null
  const sign = whole < 0 ? -1 : 1
  return whole + sign * (numerator / denominator)
}

function parseUnicodeFraction(value: string): number | null {
  const match = value.match(
    new RegExp(`^(-?)\\s*(?:(\\d+)\\s*)?([${UNICODE_FRACTION_CHARS}])$`),
  )
  if (!match) return null
  const [numerator, denominator] = UNICODE_FRACTIONS[match[3]]
  const whole = match[2] ? Number(match[2]) : 0
  const sign = match[1] === '-' ? -1 : 1
  return sign * (whole + numerator / denominator)
}

function parsePercent(value: string): number | null {
  const match = value.match(new RegExp(`^-?${NUMBER}\\s*%$`))
  if (!match) return null
  return Number(value.replace(/\s*%$/, '')) / 100
}

function parsePlainNumber(value: string): number | null {
  if (!new RegExp(`^-?${NUMBER}$`).test(value)) return null
  const parsed = Number(value.endsWith('.') ? value.slice(0, -1) : value)
  return Number.isFinite(parsed) ? parsed : null
}

export function parseNumericAnswer(raw: string, item: Item): number | null {
  let normalized = stripDecorations(normalizeRaw(raw))
  if (!normalized) return null

  // On whole-number items (linear equations, percent change) a trailing % sign
  // is decoration, e.g. "15%" means 15. On fraction items "75%" means 0.75.
  if (item.answer.kind !== 'fraction' && /%$/.test(normalized)) {
    normalized = normalized.replace(/\s*%$/, '').trim()
  }

  const fraction = parseFraction(normalized)
  if (fraction !== null) return fraction

  const mixed = parseMixed(normalized)
  if (mixed !== null) return mixed

  const unicode = parseUnicodeFraction(normalized)
  if (unicode !== null) return unicode

  const percent = parsePercent(normalized)
  if (percent !== null) {
    return item.answer.kind === 'fraction' ? percent : null
  }

  return parsePlainNumber(normalized)
}

/**
 * True when the entry can be read as a number or fraction. Assisted items use
 * answer choices, so any non-empty choice counts as readable.
 */
export function isReadableAnswer(item: Item, raw: string): boolean {
  if (item.stage === 'assisted' && item.choices) {
    return normalizeRaw(raw).length > 0
  }
  return parseNumericAnswer(raw, item) !== null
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
    return Math.abs(parsed - exact) <= DECIMAL_TOLERANCE + 1e-12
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
    forms.push(`${item.answer.display}.`)
    forms.push(`x = ${item.answer.display}`)
    forms.push(`x=${item.answer.display}`)
    forms.push(`$${item.answer.display}`)
  }
  return forms
}
