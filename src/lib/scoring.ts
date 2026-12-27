import { STAGE_LABELS, STAGE_ORDER, STAGE_SUPPORTS, itemsForConcept } from '../data/items'
import type { Attempt, ConceptId, LedgerRow, SessionResult, StageId, StageScore } from '../types'
import { gradeItem } from './parser'
import { wilsonInterval } from './wilson'

export function scoreAttempts(conceptId: ConceptId, attempts: Attempt[]): SessionResult {
  const items = itemsForConcept(conceptId)
  const byId = new Map(attempts.map((attempt) => [attempt.itemId, attempt]))

  const stages: StageScore[] = STAGE_ORDER.map((stage) => {
    const stageItems = items.filter((item) => item.stage === stage)
    const correct = stageItems.filter((item) => byId.get(item.id)?.correct).length
    return {
      stage,
      label: STAGE_LABELS[stage],
      correct,
      total: stageItems.length,
      accuracy: stageItems.length === 0 ? 0 : correct / stageItems.length,
    }
  })

  const assisted = stages[0]
  const unassistedItems = items.filter((item) => item.stage !== 'assisted')
  const unassistedCorrect = unassistedItems.filter((item) => byId.get(item.id)?.correct).length
  const unassistedTotal = unassistedItems.length
  const unassistedAccuracy = unassistedTotal === 0 ? 0 : unassistedCorrect / unassistedTotal
  const gap = assisted.accuracy - unassistedAccuracy

  const ledger: LedgerRow[] = stages.map((stage, index) => {
    const previous = index === 0 ? null : stages[index - 1]
    return {
      stage: stage.stage,
      label: stage.label,
      supports: STAGE_SUPPORTS[stage.stage],
      correct: stage.correct,
      total: stage.total,
      accuracy: stage.accuracy,
      observedDrop: previous ? previous.accuracy - stage.accuracy : null,
    }
  })

  return {
    conceptId,
    assistedCorrect: assisted.correct,
    assistedTotal: assisted.total,
    unassistedCorrect,
    unassistedTotal,
    assistedAccuracy: assisted.accuracy,
    unassistedAccuracy,
    gap,
    wilson: wilsonInterval(unassistedCorrect, unassistedTotal),
    assistedWilson: wilsonInterval(assisted.correct, assisted.total),
    stages,
    ledger,
    attempts,
  }
}

export function gradeAttempt(itemId: string, raw: string, method: string, items = itemsForConcept): Attempt {
  const item = ['fractions', 'linear', 'percent']
    .flatMap((conceptId) => items(conceptId as ConceptId))
    .find((entry) => entry.id === itemId)
  if (!item) {
    throw new Error(`Unknown item: ${itemId}`)
  }
  return {
    itemId,
    raw,
    method,
    correct: gradeItem(item, raw),
  }
}

export function perfectAttempts(conceptId: ConceptId): Attempt[] {
  return itemsForConcept(conceptId).map((item) => ({
    itemId: item.id,
    raw: item.answer.display,
    method: item.correctMethod,
    correct: true,
  }))
}

export function stageAccuracy(result: SessionResult, stage: StageId): number {
  return result.stages.find((entry) => entry.stage === stage)?.accuracy ?? 0
}
