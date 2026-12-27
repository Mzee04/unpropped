import type { ArchetypeId, StageId } from '../types'
import { mulberry32 } from './prng'

export const DEFAULT_SEED = 20261228
export const STUDENT_COUNT = 1000
export const FALSE_GAP_THRESHOLD = 0.25

export type StageProbabilities = Record<StageId, number>

export type Archetype = {
  id: ArchetypeId
  label: string
  description: string
  probabilities: StageProbabilities
}

export const ARCHETYPES: Archetype[] = [
  {
    id: 'understands',
    label: 'Understands',
    description: 'High accuracy on every stage. The assisted-unassisted gap stays small.',
    probabilities: { assisted: 0.98, stage1: 0.97, stage2: 0.96, stage3: 0.96 },
  },
  {
    id: 'leans',
    label: 'Leans on Supports',
    description: 'High assisted score. Observed drops grow after the worked example and formula card are removed.',
    probabilities: { assisted: 0.97, stage1: 0.86, stage2: 0.47, stage3: 0.21 },
  },
  {
    id: 'guesses',
    label: 'Guesses',
    description: 'About 25% on four-choice assisted items, then near 0% once free entry replaces the choices.',
    probabilities: { assisted: 0.25, stage1: 0.03, stage2: 0.03, stage3: 0.02 },
  },
  {
    id: 'slips',
    label: 'Careless Slips',
    description: 'Understands the concept, with the same occasional slip rate in assisted and unassisted conditions.',
    probabilities: { assisted: 0.9, stage1: 0.9, stage2: 0.9, stage3: 0.9 },
  },
]

export type SimulatedStudent = {
  id: number
  archetype: ArchetypeId
  assistedCorrect: number
  stage1Correct: number
  stage2Correct: number
  stage3Correct: number
  assistedAccuracy: number
  unassistedCorrect: number
  unassistedAccuracy: number
  gap: number
}

export type ArchetypeSummary = {
  id: ArchetypeId
  label: string
  n: number
  meanAssisted: number
  meanUnassisted: number
  meanGap: number
  meanStage1: number
  meanStage2: number
  meanStage3: number
  observedDrop1: number
  observedDrop2: number
  observedDrop3: number
  falseGapRate: number
}

export type GapBin = {
  label: string
  min: number
  max: number
  counts: Record<ArchetypeId, number>
}

export type SimulationResult = {
  seed: number
  studentCount: number
  students: SimulatedStudent[]
  summaries: ArchetypeSummary[]
  gapBins: GapBin[]
  understandsFalseGapRate: number
  slipsFalseGapRate: number
}

const STAGE_COUNTS: Record<StageId, number> = {
  assisted: 1,
  stage1: 2,
  stage2: 2,
  stage3: 2,
}

function bernoulliSum(rand: () => number, n: number, p: number): number {
  let hits = 0
  for (let i = 0; i < n; i += 1) {
    if (rand() < p) hits += 1
  }
  return hits
}

function mean(values: number[]): number {
  if (values.length === 0) return 0
  return values.reduce((sum, value) => sum + value, 0) / values.length
}

export function runSimulation(seed = DEFAULT_SEED, studentCount = STUDENT_COUNT): SimulationResult {
  const rand = mulberry32(seed)
  const perArchetype = Math.floor(studentCount / ARCHETYPES.length)
  const students: SimulatedStudent[] = []
  let nextId = 1

  for (const archetype of ARCHETYPES) {
    for (let i = 0; i < perArchetype; i += 1) {
      const assistedCorrect = bernoulliSum(rand, STAGE_COUNTS.assisted, archetype.probabilities.assisted)
      const stage1Correct = bernoulliSum(rand, STAGE_COUNTS.stage1, archetype.probabilities.stage1)
      const stage2Correct = bernoulliSum(rand, STAGE_COUNTS.stage2, archetype.probabilities.stage2)
      const stage3Correct = bernoulliSum(rand, STAGE_COUNTS.stage3, archetype.probabilities.stage3)
      const unassistedCorrect = stage1Correct + stage2Correct + stage3Correct
      const assistedAccuracy = assistedCorrect / STAGE_COUNTS.assisted
      const unassistedAccuracy = unassistedCorrect / 6
      students.push({
        id: nextId,
        archetype: archetype.id,
        assistedCorrect,
        stage1Correct,
        stage2Correct,
        stage3Correct,
        assistedAccuracy,
        unassistedCorrect,
        unassistedAccuracy,
        gap: assistedAccuracy - unassistedAccuracy,
      })
      nextId += 1
    }
  }

  const summaries: ArchetypeSummary[] = ARCHETYPES.map((archetype) => {
    const group = students.filter((student) => student.archetype === archetype.id)
    const meanAssisted = mean(group.map((student) => student.assistedAccuracy))
    const meanStage1 = mean(group.map((student) => student.stage1Correct / 2))
    const meanStage2 = mean(group.map((student) => student.stage2Correct / 2))
    const meanStage3 = mean(group.map((student) => student.stage3Correct / 2))
    const meanUnassisted = mean(group.map((student) => student.unassistedAccuracy))
    const meanGap = mean(group.map((student) => student.gap))
    const falseGapRate =
      group.filter((student) => student.gap >= FALSE_GAP_THRESHOLD).length / group.length
    return {
      id: archetype.id,
      label: archetype.label,
      n: group.length,
      meanAssisted,
      meanUnassisted,
      meanGap,
      meanStage1,
      meanStage2,
      meanStage3,
      observedDrop1: meanAssisted - meanStage1,
      observedDrop2: meanStage1 - meanStage2,
      observedDrop3: meanStage2 - meanStage3,
      falseGapRate,
    }
  })

  // Starts at -1 so students whose unassisted score beats their assisted score
  // (gap below -20 pp) are counted instead of silently dropped.
  const edges = [-1, -0.2, 0, 0.2, 0.4, 0.6, 0.8, 1.01]
  const gapBins: GapBin[] = []
  for (let i = 0; i < edges.length - 1; i += 1) {
    const min = edges[i]
    const max = edges[i + 1]
    const counts = {
      understands: 0,
      leans: 0,
      guesses: 0,
      slips: 0,
    }
    for (const student of students) {
      if (student.gap >= min && student.gap < max) {
        counts[student.archetype] += 1
      }
    }
    gapBins.push({
      label:
        i === 0
          ? `-100 to ${Math.round(max * 100)}`
          : `${Math.round(min * 100)} to ${Math.round(Math.min(max, 1) * 100)}`,
      min,
      max,
      counts,
    })
  }

  const understands = summaries.find((summary) => summary.id === 'understands')
  const slips = summaries.find((summary) => summary.id === 'slips')

  return {
    seed,
    studentCount: students.length,
    students,
    summaries,
    gapBins,
    understandsFalseGapRate: understands?.falseGapRate ?? 0,
    slipsFalseGapRate: slips?.falseGapRate ?? 0,
  }
}
