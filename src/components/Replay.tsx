import { useEffect, useMemo, useState } from 'react'
import { itemsForConcept } from '../data/items'
import { controlResult, demoAttempts, demoResult, REPLAY_BEAT_MS, REPLAY_BEATS, REPLAY_CONCEPT } from '../lib/replay'
import { ItemCard } from './ItemCard'
import { Results } from './Results'

type ReplayProps = {
  /** Incremented by "Fire it for me" so every click restarts the replay from beat 0 and plays. */
  restartToken?: number
}

export function Replay({ restartToken = 0 }: ReplayProps) {
  const items = useMemo(() => itemsForConcept(REPLAY_CONCEPT), [])
  const attempts = useMemo(() => demoAttempts(), [])
  const result = useMemo(() => demoResult(), [])
  const control = useMemo(() => controlResult(REPLAY_CONCEPT), [])
  const [beatIndex, setBeatIndex] = useState(0)
  // First load shows the opening screen; clicking "Fire it for me" starts playback.
  const [playing, setPlaying] = useState(false)
  const [showControl, setShowControl] = useState(false)
  const [seenToken, setSeenToken] = useState(restartToken)

  if (restartToken !== seenToken) {
    setSeenToken(restartToken)
    setBeatIndex(0)
    setPlaying(true)
    setShowControl(false)
  }

  const beat = REPLAY_BEATS[beatIndex]
  const atEnd = beatIndex >= REPLAY_BEATS.length - 1

  useEffect(() => {
    if (!playing || atEnd) return
    const timer = window.setTimeout(() => {
      setBeatIndex((index) => Math.min(index + 1, REPLAY_BEATS.length - 1))
    }, REPLAY_BEAT_MS)
    return () => window.clearTimeout(timer)
  }, [playing, atEnd, beatIndex])

  function restart() {
    setBeatIndex(0)
    setPlaying(true)
    setShowControl(false)
  }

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
    <div className="space-y-2 sm:space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2 border border-rule bg-sheet p-2 sm:gap-3 sm:p-3">
        <p className="hidden text-sm sm:block">
          Seeded replay · Fractions · assisted 100, then supports come off in fixed order. It ends on
          the 100% vs 2/6 ledger.
        </p>
        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => {
              if (atEnd) {
                setBeatIndex(0)
                setShowControl(false)
                setPlaying(true)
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
              setShowControl(false)
              setBeatIndex((index) => Math.max(0, index - 1))
            }}
            disabled={beatIndex === 0}
            className="border border-rule bg-paper px-3 py-1.5 text-sm disabled:opacity-50"
          >
            Step back
          </button>
          <button
            type="button"
            onClick={() => {
              setPlaying(false)
              setShowControl(false)
              setBeatIndex((index) => Math.min(REPLAY_BEATS.length - 1, index + 1))
            }}
            disabled={atEnd}
            className="border border-rule bg-paper px-3 py-1.5 text-sm disabled:opacity-50"
          >
            Step forward
          </button>
          <button
            type="button"
            onClick={restart}
            className="border border-rule bg-paper px-3 py-1.5 text-sm"
          >
            Restart
          </button>
        </div>
      </div>

      <p className="font-mono text-xs text-muted">
        Beat {beatIndex + 1} of {REPLAY_BEATS.length}
        {beatIndex === 0 && !playing ? ' · press Play to start' : ''}
        {atEnd ? ' · stopped on the ledger' : ''}
      </p>

      {beat.kind === 'intro' && (
        <section className="border border-rule bg-sheet p-4 sm:p-6">
          <h2 className="font-serif text-2xl sm:text-3xl">A homework item already marked 100</h2>
          <p className="mt-3 max-w-2xl text-sm leading-6">
            This replay follows one assisted Fractions item with answer choices, a worked example,
            and a formula card on screen. Then it takes the help away in three stages and stops on
            the support ledger: assisted 100% versus unassisted 2/6. A control student is available
            there as a separate button.
          </p>
        </section>
      )}

      {beat.kind === 'remove' && (
        <section className="border border-ink bg-chip p-4 sm:p-6">
          <h2 className="font-serif text-2xl sm:text-3xl">Take the help away</h2>
          <p className="mt-3 max-w-2xl text-sm leading-6">
            The assisted mark stays 100. The next six items are authored to match in skill and step
            count, with different numbers. Only the supports change.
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
          highlightChoice={currentAttempt.raw}
          markedScore={currentItem.stage === 'assisted' ? '100' : undefined}
          readOnly
        />
      )}

      {beat.kind === 'ledger' && (
        <Results
          result={result}
          title={showControl ? 'Replay contrast' : 'Replay ledger'}
          showControl={showControl}
          control={control}
          onToggleControl={() => setShowControl((value) => !value)}
        />
      )}
    </div>
  )
}
