import { useEffect, useMemo, useState } from 'react'
import { itemsForConcept } from '../data/items'
import { controlResult, demoAttempts, demoResult, REPLAY_BEAT_MS, REPLAY_BEATS, REPLAY_CONCEPT } from '../lib/replay'
import { ItemCard } from './ItemCard'
import { Results } from './Results'

export function Replay() {
  const items = useMemo(() => itemsForConcept(REPLAY_CONCEPT), [])
  const attempts = useMemo(() => demoAttempts(), [])
  const result = useMemo(() => demoResult(), [])
  const control = useMemo(() => controlResult(REPLAY_CONCEPT), [])
  const [beatIndex, setBeatIndex] = useState(0)
  const [playing, setPlaying] = useState(true)
  const [controlOverride, setControlOverride] = useState<boolean | null>(null)

  const beat = REPLAY_BEATS[beatIndex]
  const atEnd = beatIndex >= REPLAY_BEATS.length - 1
  const showControl = controlOverride ?? beat.kind === 'control'

  useEffect(() => {
    if (!playing || atEnd) return
    const timer = window.setTimeout(() => {
      setControlOverride(null)
      setBeatIndex((index) => Math.min(index + 1, REPLAY_BEATS.length - 1))
    }, REPLAY_BEAT_MS)
    return () => window.clearTimeout(timer)
  }, [playing, atEnd, beatIndex])

  const currentItem = (() => {
    if (beat.kind === 'assisted') return items[0]
    if (beat.kind === 'stage') {
      const stageItems = items.filter((item) => item.stage === beat.stage)
      return stageItems[beat.itemIndex]
    }
    return null
  })()

  const currentAttempt = currentItem
    ? attempts.find((attempt) => attempt.itemId === currentItem.id)
    : undefined

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3 border border-rule bg-sheet p-3">
        <p className="text-sm">
          Seeded replay · Fractions · assisted 100, then supports come off in fixed order.
        </p>
        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => {
              if (atEnd) {
                setBeatIndex(0)
                setPlaying(true)
                setControlOverride(null)
                return
              }
              setPlaying((value) => !value)
            }}
            className="border border-ink bg-ink px-3 py-1.5 text-sm text-sheet"
          >
            {playing && !atEnd ? 'Pause' : atEnd ? 'Replay' : 'Play'}
          </button>
          <button
            type="button"
            onClick={() => {
              setPlaying(false)
              setControlOverride(null)
              setBeatIndex((index) => Math.max(0, index - 1))
            }}
            className="border border-rule bg-paper px-3 py-1.5 text-sm"
          >
            Step back
          </button>
          <button
            type="button"
            onClick={() => {
              setPlaying(false)
              setControlOverride(null)
              setBeatIndex((index) => Math.min(REPLAY_BEATS.length - 1, index + 1))
            }}
            className="border border-rule bg-paper px-3 py-1.5 text-sm"
          >
            Step forward
          </button>
          <button
            type="button"
            onClick={() => {
              setBeatIndex(0)
              setPlaying(true)
              setControlOverride(null)
            }}
            className="border border-rule bg-paper px-3 py-1.5 text-sm"
          >
            Restart
          </button>
        </div>
      </div>

      <p className="font-mono text-xs text-muted">
        Beat {beatIndex + 1} of {REPLAY_BEATS.length}
      </p>

      {beat.kind === 'intro' && (
        <section className="border border-rule bg-sheet p-6">
          <h2 className="font-serif text-3xl">A homework item already marked 100</h2>
          <p className="mt-3 max-w-2xl text-sm leading-6">
            This replay follows one assisted Fractions item with answer choices, a worked example,
            and a formula card on screen. Then it takes the help away in three stages and opens the
            support ledger. A control student who understands the skill is shown last.
          </p>
        </section>
      )}

      {beat.kind === 'remove' && (
        <section className="border border-ink bg-chip p-6">
          <h2 className="font-serif text-3xl">Take the help away</h2>
          <p className="mt-3 max-w-2xl text-sm leading-6">
            The assisted mark stays 100. The next six items keep the same skill, step count, and
            difficulty, with different numbers. Only the supports change.
          </p>
        </section>
      )}

      {currentItem && currentAttempt && (
        <ItemCard
          item={currentItem}
          stage={currentItem.stage}
          itemNumber={items.findIndex((item) => item.id === currentItem.id) + 1}
          itemTotal={items.length}
          raw={currentAttempt.raw}
          method={currentAttempt.method}
          highlightChoice={currentAttempt.raw}
          markedScore={currentItem.stage === 'assisted' ? '100' : undefined}
          readOnly
        />
      )}

      {(beat.kind === 'ledger' || beat.kind === 'control') && (
        <Results
          result={result}
          title={beat.kind === 'control' ? 'Replay contrast' : 'Replay ledger'}
          showControl={showControl}
          control={control}
          onToggleControl={() => setControlOverride((value) => !(value ?? beat.kind === 'control'))}
        />
      )}
    </div>
  )
}
