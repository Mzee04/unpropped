import { useMemo, useRef, useState } from 'react'
import { CONCEPTS, itemsForConcept } from '../data/items'
import { controlResult } from '../lib/replay'
import { gradeAttempt, scoreAttempts } from '../lib/scoring'
import type { Attempt, ConceptId } from '../types'
import { ItemCard } from './ItemCard'
import { Results } from './Results'

export function LiveProtocol() {
  const [conceptId, setConceptId] = useState<ConceptId>('fractions')
  const [started, setStarted] = useState(false)
  const [index, setIndex] = useState(0)
  const [raw, setRaw] = useState('')
  const [method, setMethod] = useState('')
  const [attempts, setAttempts] = useState<Attempt[]>([])
  const [showControl, setShowControl] = useState(false)
  const [justRecorded, setJustRecorded] = useState(false)
  const [formError, setFormError] = useState('')
  const submitLock = useRef(false)

  const items = useMemo(() => itemsForConcept(conceptId), [conceptId])
  const item = items[index]
  const finished = started && attempts.length === items.length
  const result = finished ? scoreAttempts(conceptId, attempts) : null
  const control = useMemo(() => controlResult(conceptId), [conceptId])

  function reset(nextConcept = conceptId) {
    setConceptId(nextConcept)
    setStarted(false)
    setIndex(0)
    setRaw('')
    setMethod('')
    setAttempts([])
    setShowControl(false)
    setJustRecorded(false)
    setFormError('')
    submitLock.current = false
  }

  function submit() {
    if (!item || submitLock.current || justRecorded) return
    if (!raw.trim()) {
      setFormError('Enter an answer before recording.')
      return
    }
    if (item.stage !== 'assisted' && !method) {
      setFormError('Select the method you used. Scoring still uses the numeric answer only.')
      return
    }
    setFormError('')
    submitLock.current = true
    const attempt = gradeAttempt(item.id, raw, method)
    setAttempts((current) => [...current, attempt])
    setJustRecorded(true)
    window.setTimeout(() => {
      setJustRecorded(false)
      setRaw('')
      setMethod('')
      setIndex((value) => value + 1)
      submitLock.current = false
    }, 450)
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
        method={method}
        recorded={justRecorded}
        submitDisabled={justRecorded}
        onRaw={setRaw}
        onMethod={setMethod}
        onSubmit={submit}
      />
      {formError && <p className="text-sm text-mark">{formError}</p>}
    </div>
  )
}
