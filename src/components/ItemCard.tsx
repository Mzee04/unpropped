import type { FormEvent } from 'react'
import { STAGE_LABELS } from '../data/items'
import { ROUNDING_HINT } from '../lib/parser'
import type { Item, StageId } from '../types'
import { SupportStrip } from './SupportStrip'

type ItemCardProps = {
  item: Item
  stage: StageId
  itemNumber: number
  itemTotal: number
  raw: string
  recorded?: boolean
  readOnly?: boolean
  submitDisabled?: boolean
  markedScore?: string
  highlightChoice?: string
  formatError?: string
  onRaw?: (value: string) => void
  onSubmit?: () => void
}

export function ItemCard({
  item,
  stage,
  itemNumber,
  itemTotal,
  raw,
  recorded = false,
  readOnly = false,
  submitDisabled = false,
  markedScore,
  highlightChoice,
  formatError,
  onRaw,
  onSubmit,
}: ItemCardProps) {
  const showChoices = stage === 'assisted'
  const showExample = stage === 'assisted' || stage === 'stage1'
  const showFormula = stage !== 'stage3'

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (!readOnly && !submitDisabled) onSubmit?.()
  }

  return (
    <article className="border border-rule bg-sheet p-2.5 sm:p-6">
      <div className="flex flex-wrap items-baseline justify-between gap-2">
        <p className="font-mono text-[11px] uppercase tracking-[0.18em] text-muted">
          {STAGE_LABELS[stage]} · item {itemNumber} of {itemTotal}
          {markedScore ? ` · marked ${markedScore}` : ''}
        </p>
        <p className="hidden font-mono text-xs text-muted sm:block">{item.skill}</p>
      </div>
      <h2 className="mt-2 hidden font-serif text-xl leading-snug text-ink sm:mt-3 sm:block sm:text-3xl">{item.prompt}</h2>
      <div className="mt-3 hidden sm:mt-4 sm:block">
        <SupportStrip stage={stage} />
      </div>

      <div className="mt-4 grid gap-4 sm:mt-5 lg:grid-cols-[minmax(0,1.2fr)_minmax(0,0.8fr)]">
        <form onSubmit={handleSubmit} noValidate>
          <h2 className="mb-2 font-serif text-xl leading-snug text-ink sm:hidden">{item.prompt}</h2>
          <div className="mb-3 sm:hidden">
            <SupportStrip stage={stage} />
          </div>
          {showChoices && item.choices ? (
            <fieldset className="grid grid-cols-2 gap-2 sm:grid-cols-1">
              <legend className="mb-2 text-sm font-medium">Choose one answer</legend>
              {item.choices.map((choice) => {
                const selected = (highlightChoice ?? raw) === choice
                return (
                  <label
                    key={choice}
                    className={`flex cursor-pointer items-center gap-2 border px-2 py-2 sm:gap-3 sm:px-3 ${
                      selected ? 'border-ink bg-chip' : 'border-rule bg-paper'
                    }`}
                  >
                    <input
                      type="radio"
                      name={item.id}
                      value={choice}
                      checked={selected}
                      disabled={readOnly}
                      onChange={() => onRaw?.(choice)}
                    />
                    <span className="font-mono text-lg">{choice}</span>
                  </label>
                )
              })}
            </fieldset>
          ) : (
            <div className="space-y-2">
              <label className="block text-sm font-medium" htmlFor={`${item.id}-answer`}>
                Enter the answer
              </label>
              <input
                id={`${item.id}-answer`}
                value={raw}
                readOnly={readOnly}
                onChange={(event) => onRaw?.(event.target.value)}
                className="w-full border border-ink bg-paper px-3 py-2 font-mono text-lg"
                placeholder={item.answer.kind === 'fraction' ? 'e.g. 3/4, 0.75, .75 or ¾' : 'e.g. 12'}
                autoComplete="off"
                inputMode={item.answer.kind === 'fraction' ? 'text' : 'decimal'}
                aria-invalid={formatError ? true : undefined}
                aria-describedby={`${item.id}-hint${formatError ? ` ${item.id}-error` : ''}`}
              />
              <p id={`${item.id}-hint`} className="text-xs text-muted">
                {item.answer.kind === 'fraction'
                  ? ROUNDING_HINT
                  : 'Whole numbers, decimals such as 12.0, "x = 12", and a leading $ are accepted.'}
              </p>
              {formatError && (
                <p id={`${item.id}-error`} role="alert" className="text-sm text-mark">
                  {formatError}
                </p>
              )}
            </div>
          )}

          {!readOnly && (
            <button
              type="submit"
              disabled={submitDisabled}
              className="mt-4 border border-ink bg-ink px-4 py-2 text-sm text-sheet disabled:opacity-50"
            >
              Record answer
            </button>
          )}
          {recorded && (
            <p className="mt-3 font-mono text-sm text-good">Answer recorded. The key stays hidden until the ledger.</p>
          )}
        </form>

        <aside className="space-y-3">
          {showExample && (
            <section className="border border-rule bg-paper p-3">
              <h3 className="font-mono text-[11px] uppercase tracking-wider text-muted">
                {item.workedExample.title}
              </h3>
              <ol className="mt-2 list-decimal space-y-1 pl-5 text-sm">
                {item.workedExample.steps.map((step) => (
                  <li key={step}>{step}</li>
                ))}
              </ol>
            </section>
          )}
          {showFormula && (
            <section className="border border-rule bg-paper p-3">
              <h3 className="font-mono text-[11px] uppercase tracking-wider text-muted">
                {item.formulaCard.title}
              </h3>
              <ol className="mt-2 list-decimal space-y-1 pl-5 text-sm">
                {item.formulaCard.lines.map((line) => (
                  <li key={line}>{line}</li>
                ))}
              </ol>
            </section>
          )}
          {!showExample && !showFormula && (
            <section className="border border-dashed border-rule p-3 text-sm text-muted">
              All three supports are off. This item is unassisted production.
            </section>
          )}
        </aside>
      </div>
    </article>
  )
}
