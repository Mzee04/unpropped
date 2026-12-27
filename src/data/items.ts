import type { Concept, ConceptId, FormulaCard, Item, StageId, WorkedExample } from '../types'
import { addFractions, percentIncrease, solveLinear } from '../lib/math'

export const CONCEPTS: Concept[] = [
  {
    id: 'fractions',
    name: 'Fractions',
    skill: 'Add two fractions with unlike denominators, then simplify.',
    stepCount: 3,
  },
  {
    id: 'linear',
    name: 'Linear Equations',
    skill: 'Solve ax + b = c for x with integer coefficients.',
    stepCount: 2,
  },
  {
    id: 'percent',
    name: 'Percent Change',
    skill: 'Increase a quantity by a given percent and report the new amount.',
    stepCount: 3,
  },
]

const FRACTION_METHODS = [
  'Rewrite with a common denominator, then add',
  'Add the numerators and add the denominators',
  'Multiply the two fractions',
]

const LINEAR_METHODS = [
  'Subtract the constant, then divide by the coefficient',
  'Divide by the coefficient first, then subtract',
  'Add the constant, then divide',
]

const PERCENT_METHODS = [
  'Find the percent of the original, then add it',
  'Add the percent number to the original',
  'Multiply the original by the percent',
]

const FRACTION_EXAMPLE: WorkedExample = {
  title: 'Worked example: 1/2 + 1/4',
  steps: [
    'The least common denominator of 2 and 4 is 4.',
    'Rewrite 1/2 as 2/4.',
    'Add: 2/4 + 1/4 = 3/4.',
  ],
}

const LINEAR_EXAMPLE: WorkedExample = {
  title: 'Worked example: 2x + 3 = 11',
  steps: [
    'Subtract 3 from both sides: 2x = 8.',
    'Divide both sides by 2: x = 4.',
    'Check: 2(4) + 3 = 11.',
  ],
}

const PERCENT_EXAMPLE: WorkedExample = {
  title: 'Worked example: increase 50 by 10%',
  steps: [
    '10% as a decimal is 0.10.',
    '10% of 50 is 5.',
    'New amount: 50 + 5 = 55.',
  ],
}

const FRACTION_CARD: FormulaCard = {
  title: 'Formula card: adding fractions',
  lines: [
    'Find the least common denominator.',
    'Rewrite each fraction with that denominator.',
    'Add the numerators and keep the denominator.',
    'Simplify if a common factor remains.',
  ],
}

const LINEAR_CARD: FormulaCard = {
  title: 'Formula card: ax + b = c',
  lines: [
    'Subtract b from both sides.',
    'Divide both sides by a.',
    'The result is x.',
  ],
}

const PERCENT_CARD: FormulaCard = {
  title: 'Formula card: percent increase',
  lines: [
    'Convert the percent to a decimal by dividing by 100.',
    'Multiply the original amount by that decimal to get the change.',
    'Add the change to the original amount.',
  ],
}

type FractionSpec = {
  id: string
  stage: StageId
  a: number
  b: number
  c: number
  d: number
  choices?: string[]
}

type LinearSpec = {
  id: string
  stage: StageId
  a: number
  b: number
  c: number
  choices?: string[]
}

type PercentSpec = {
  id: string
  stage: StageId
  original: number
  percent: number
  choices?: string[]
}

function fractionItem(spec: FractionSpec): Item {
  const sum = addFractions(spec.a, spec.b, spec.c, spec.d)
  return {
    id: spec.id,
    conceptId: 'fractions',
    stage: spec.stage,
    prompt: `Compute ${spec.a}/${spec.b} + ${spec.c}/${spec.d}.`,
    skill: CONCEPTS[0].skill,
    stepCount: CONCEPTS[0].stepCount,
    answer: {
      kind: 'fraction',
      value: sum.value,
      display: sum.display,
      numerator: sum.numerator,
      denominator: sum.denominator,
    },
    choices: spec.choices,
    methods: FRACTION_METHODS,
    correctMethod: FRACTION_METHODS[0],
    workedExample: FRACTION_EXAMPLE,
    formulaCard: FRACTION_CARD,
  }
}

function linearItem(spec: LinearSpec): Item {
  const x = solveLinear(spec.a, spec.b, spec.c)
  return {
    id: spec.id,
    conceptId: 'linear',
    stage: spec.stage,
    prompt: `Solve for x: ${spec.a}x + ${spec.b} = ${spec.c}.`,
    skill: CONCEPTS[1].skill,
    stepCount: CONCEPTS[1].stepCount,
    answer: {
      kind: 'number',
      value: x,
      display: String(x),
    },
    choices: spec.choices,
    methods: LINEAR_METHODS,
    correctMethod: LINEAR_METHODS[0],
    workedExample: LINEAR_EXAMPLE,
    formulaCard: LINEAR_CARD,
  }
}

function percentItem(spec: PercentSpec): Item {
  const next = percentIncrease(spec.original, spec.percent)
  return {
    id: spec.id,
    conceptId: 'percent',
    stage: spec.stage,
    prompt: `A quantity of ${spec.original} is increased by ${spec.percent}%. What is the new amount?`,
    skill: CONCEPTS[2].skill,
    stepCount: CONCEPTS[2].stepCount,
    answer: {
      kind: 'number',
      value: next,
      display: String(next),
    },
    choices: spec.choices,
    methods: PERCENT_METHODS,
    correctMethod: PERCENT_METHODS[0],
    workedExample: PERCENT_EXAMPLE,
    formulaCard: PERCENT_CARD,
  }
}

export const ITEMS: Item[] = [
  fractionItem({
    id: 'fr-assisted',
    stage: 'assisted',
    a: 2,
    b: 3,
    c: 1,
    d: 6,
    choices: ['3/9', '5/6', '3/6', '1/3'],
  }),
  fractionItem({ id: 'fr-s1a', stage: 'stage1', a: 3, b: 4, c: 1, d: 8 }),
  fractionItem({ id: 'fr-s1b', stage: 'stage1', a: 3, b: 5, c: 1, d: 10 }),
  fractionItem({ id: 'fr-s2a', stage: 'stage2', a: 1, b: 3, c: 1, d: 9 }),
  fractionItem({ id: 'fr-s2b', stage: 'stage2', a: 3, b: 8, c: 1, d: 4 }),
  fractionItem({ id: 'fr-s3a', stage: 'stage3', a: 5, b: 6, c: 1, d: 12 }),
  fractionItem({ id: 'fr-s3b', stage: 'stage3', a: 2, b: 9, c: 1, d: 3 }),

  linearItem({
    id: 'ln-assisted',
    stage: 'assisted',
    a: 3,
    b: 5,
    c: 20,
    choices: ['15', '5', '25', '8'],
  }),
  // Answers are 5, 3, 6, 4, 8, 9, 7: no number repeats, so typing one number
  // every time cannot score more than 1/6 unassisted.
  linearItem({ id: 'ln-s1a', stage: 'stage1', a: 4, b: 7, c: 19 }),
  linearItem({ id: 'ln-s1b', stage: 'stage1', a: 2, b: 9, c: 21 }),
  linearItem({ id: 'ln-s2a', stage: 'stage2', a: 5, b: 3, c: 23 }),
  linearItem({ id: 'ln-s2b', stage: 'stage2', a: 3, b: 8, c: 32 }),
  linearItem({ id: 'ln-s3a', stage: 'stage3', a: 4, b: 6, c: 42 }),
  linearItem({ id: 'ln-s3b', stage: 'stage3', a: 2, b: 11, c: 25 }),

  percentItem({
    id: 'pc-assisted',
    stage: 'assisted',
    original: 40,
    percent: 15,
    choices: ['55', '46', '6', '15'],
  }),
  percentItem({ id: 'pc-s1a', stage: 'stage1', original: 80, percent: 25 }),
  percentItem({ id: 'pc-s1b', stage: 'stage1', original: 50, percent: 20 }),
  percentItem({ id: 'pc-s2a', stage: 'stage2', original: 60, percent: 10 }),
  percentItem({ id: 'pc-s2b', stage: 'stage2', original: 120, percent: 15 }),
  percentItem({ id: 'pc-s3a', stage: 'stage3', original: 200, percent: 5 }),
  percentItem({ id: 'pc-s3b', stage: 'stage3', original: 90, percent: 30 }),
]

export const STAGE_ORDER: StageId[] = ['assisted', 'stage1', 'stage2', 'stage3']

export const STAGE_LABELS: Record<StageId, string> = {
  assisted: 'Assisted baseline',
  stage1: 'Stage 1 — Choices off',
  stage2: 'Stage 2 — Worked example off',
  stage3: 'Stage 3 — Formula card off',
}

export const STAGE_SUPPORTS: Record<StageId, string> = {
  assisted: 'Answer choices, worked example, and formula card',
  stage1: 'Worked example and formula card',
  stage2: 'Formula card only',
  stage3: 'No supports',
}

export function itemsForConcept(conceptId: ConceptId): Item[] {
  return ITEMS.filter((item) => item.conceptId === conceptId)
}

export function conceptById(conceptId: ConceptId): Concept {
  const concept = CONCEPTS.find((entry) => entry.id === conceptId)
  if (!concept) {
    throw new Error(`Unknown concept: ${conceptId}`)
  }
  return concept
}

export function itemById(id: string): Item {
  const item = ITEMS.find((entry) => entry.id === id)
  if (!item) {
    throw new Error(`Unknown item: ${id}`)
  }
  return item
}
