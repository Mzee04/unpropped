export type ConceptId = 'fractions' | 'linear' | 'percent'

export type StageId = 'assisted' | 'stage1' | 'stage2' | 'stage3'

export type AnswerKind = 'fraction' | 'number'

export type ItemAnswer = {
  kind: AnswerKind
  value: number
  display: string
  numerator?: number
  denominator?: number
}

export type WorkedExample = {
  title: string
  steps: string[]
}

export type FormulaCard = {
  title: string
  lines: string[]
}

export type Item = {
  id: string
  conceptId: ConceptId
  stage: StageId
  prompt: string
  skill: string
  stepCount: number
  answer: ItemAnswer
  choices?: string[]
  methods: string[]
  correctMethod: string
  workedExample: WorkedExample
  formulaCard: FormulaCard
}

export type Concept = {
  id: ConceptId
  name: string
  skill: string
  stepCount: number
}

export type Attempt = {
  itemId: string
  raw: string
  method: string
  correct: boolean
}

export type StageScore = {
  stage: StageId
  label: string
  correct: number
  total: number
  accuracy: number
}

export type LedgerRow = {
  stage: StageId
  label: string
  supports: string
  correct: number
  total: number
  accuracy: number
  observedDrop: number | null
}

export type WilsonInterval = {
  low: number
  high: number
  n: number
  successes: number
}

export type SessionResult = {
  conceptId: ConceptId
  assistedCorrect: number
  assistedTotal: number
  unassistedCorrect: number
  unassistedTotal: number
  assistedAccuracy: number
  unassistedAccuracy: number
  gap: number
  /** Wilson 95% interval over the six unassisted items. */
  wilson: WilsonInterval
  /** Wilson 95% interval over the assisted baseline (1 item, so very wide). */
  assistedWilson: WilsonInterval
  stages: StageScore[]
  ledger: LedgerRow[]
  attempts: Attempt[]
}

export type ArchetypeId = 'understands' | 'leans' | 'guesses' | 'slips'
