import { itemsForConcept } from '../data/items'
import type { Attempt, ConceptId } from '../types'
import { gradeAttempt, perfectAttempts, scoreAttempts } from './scoring'

export const REPLAY_CONCEPT: ConceptId = 'fractions'

const DEMO_RAW: Record<string, string> = {
  'fr-assisted': '5/6',
  'fr-s1a': '7/8',
  'fr-s1b': '7/10',
  'fr-s2a': '2/9',
  'fr-s2b': '4/12',
  'fr-s3a': '6/18',
  'fr-s3b': '3/12',
}

export function demoAttempts(): Attempt[] {
  return itemsForConcept(REPLAY_CONCEPT).map((item) =>
    gradeAttempt(item.id, DEMO_RAW[item.id] ?? '', ''),
  )
}

export function demoResult() {
  return scoreAttempts(REPLAY_CONCEPT, demoAttempts())
}

export function controlResult(conceptId: ConceptId = REPLAY_CONCEPT) {
  return scoreAttempts(conceptId, perfectAttempts(conceptId))
}

export type ReplayBeat =
  | { kind: 'intro' }
  | { kind: 'assisted' }
  | { kind: 'remove' }
  | { kind: 'stage'; stage: 'stage1' | 'stage2' | 'stage3'; itemIndex: 0 | 1 }
  | { kind: 'ledger' }

export const REPLAY_BEATS: ReplayBeat[] = [
  { kind: 'intro' },
  { kind: 'assisted' },
  { kind: 'remove' },
  { kind: 'stage', stage: 'stage1', itemIndex: 0 },
  { kind: 'stage', stage: 'stage1', itemIndex: 1 },
  { kind: 'stage', stage: 'stage2', itemIndex: 0 },
  { kind: 'stage', stage: 'stage2', itemIndex: 1 },
  { kind: 'stage', stage: 'stage3', itemIndex: 0 },
  { kind: 'stage', stage: 'stage3', itemIndex: 1 },
  { kind: 'ledger' },
]

/** Milliseconds each beat stays on screen. Slow enough to read on a phone. */
export const REPLAY_BEAT_MS = 3000
