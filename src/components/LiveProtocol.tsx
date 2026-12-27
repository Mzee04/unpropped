import { useEffect, useMemo, useRef, useState } from 'react'
import { CONCEPTS, itemsForConcept } from '../data/items'
import { isReadableAnswer } from '../lib/parser'
import { controlResult } from '../lib/replay'
import { gradeAttempt, scoreAttempts } from '../lib/scoring'
import type { Attempt, ConceptId } from '../types'
import { ItemCard } from './ItemCard'
import { Results } from './Results'

const ADVANCE_DELAY_MS = 450

export function LiveProtocol() {
  const [conceptId, setConceptId] = useState<ConceptId>('fractions')
  const [started, setStarted] = useState(false)
  const [index, setIndex] = useState(0)
  const [raw, setRaw] = useState('')
  const [attempts, setAttempts] = useState<Attempt[]>([])
  const [showControl, setShowControl] = useState(false)
  const [justRecorded, setJustRecorded] = useState(false)
  const [formError, setFormError] = useState('')
  const [formatError, setFormatError] = useState('')
  const submitLock = useRef(false)
  const advanceTimer = useRef<number | null>(null)

  const items = useMemo(() => itemsForConcept(conceptId), [conceptId])
  const item = items[index]
  const finished = started && attempts.length === items.length
  const result = finished ? scoreAttempts(conceptId, attempts) : null
  const control = useMemo(() => controlResult(conceptId), [conceptId])

  function cancelAdvance() {
    if (advanceTimer.current !== null) {
      window.clearTimeout(advanceTimer.current)
      advanceTimer.current = null
    }
  }

  useEffect(() => cancelAdvance, [])

  function reset(nextConcept = conceptId) {
    cancelAdvance()
    setConceptId(nextConcept)
    setStarted(false)
    setIndex(0)
    setRaw('')
    setAttempts([])
    setShowControl(false)
    setJustRecorded(false)
    setFormError('')
    setFormatError('')
    submitLock.current = false
  }

  function submit() {
    if (!item || submitLock.current || justRecorded) return
    if (!raw.trim()) {
      setFormError(item.stage === 'assisted' ? 'Choose an answer before recording.' : 'Enter an answer before recording.')
      setFormatError('')
      return
    }
    if (!isReadableAnswer(item, raw)) {
      setFormatError(
        'That entry could not be read as a number or fraction, so it was not recorded. Please re-enter it, for example 3/4, 0.75, .75, ½, or 12.',
      )
      setFormError('')
      return
    }
    setFormError('')
    setFormatError('')
    submitLock.current = true
    const attempt = gradeAttempt(item.id, raw, '')
    setAttempts((current) => [...current, attempt])
    setJustRecorded(true)
    cancelAdvance()
    advanceTimer.current = window.setTimeout(() => {
      advanceTimer.current = null
      setJustRecorded(false)
      setRaw('')
      setIndex((value) => value + 1)
      submitLock.current = false
    }, ADVANCE_DELAY_MS)
  }

  if (!started) {
    return (
      <section className="border border-rule bg-sheet p-5">
        <h2 className="font-serif text-3xl">Take the help away</h2>
        <p className="mt-2 max-w-2xl text-sm leading-6 text-muted">
          Pick a concept and run the protocol. The first item is assisted and scored as marked.
          Then choices, the worked example, and the formula card come off in that fixed order.
        </p>
        <div className="mt-4 flex flex-wrap gap-2">
          {CONCEPTS.map((concept) => (
            <button
              key={concept.id}
              type="button"
              onClick={() => setConceptId(concept.id)}
              className={`border px-3 py-2 text-sm ${
                conceptId === concept.id ? 'border-ink bg-ink text-sheet' : 'border-rule bg-paper'
              }`}
            >
              {concept.name}
            </button>
          ))}
        </div>
        <p className="mt-4 text-sm">{CONCEPTS.find((concept) => concept.id === conceptId)?.skill}</p>
        <button
          type="button"
          onClick={() => setStarted(true)}
          className="mt-5 border border-ink bg-ink px-4 py-2 text-sm text-sheet"
        >
          Start protocol
        </button>
      </section>
    )
  }

  if (finished && result) {
    return (
      <Results
        result={result}
        title="Live protocol"
        showControl={showControl}
        control={control}
        onToggleControl={() => setShowControl((value) => !value)}
        onReset={() => reset()}
      />
    )
  }

  if (!item) return null

  return (
    <div className="space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <p className="text-sm text-muted">
          Live run · {CONCEPTS.find((concept) => concept.id === conceptId)?.name} · answers stay
          hidden until the ledger
        </p>
        <button type="button" onClick={() => reset()} className="border border-rule bg-sheet px-3 py-1.5 text-sm">
          Change concept
        </button>
      </div>
      <ItemCard
        item={item}
        stage={item.stage}
        itemNumber={index + 1}
        itemTotal={items.length}
        raw={raw}
        recorded={justRecorded}
        submitDisabled={justRecorded}
        formatError={formatError}
        onRaw={(value) => {
          setRaw(value)
          if (formatError) setFormatError('')
          if (formError) setFormError('')
        }}
        onSubmit={submit}
      />
      {formError && (
        <p role="alert" className="text-sm text-mark">
          {formError}
        </p>
      )}
    </div>
  )
}
