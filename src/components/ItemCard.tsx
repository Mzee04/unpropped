import { STAGE_LABELS } from '../data/items'
import type { Item, StageId } from '../types'
import { SupportStrip } from './SupportStrip'

type ItemCardProps = {
  item: Item
  stage: StageId
  itemNumber: number
  itemTotal: number
  raw: string
  method: string
  recorded?: boolean
  readOnly?: boolean
  submitDisabled?: boolean
  markedScore?: string
  highlightChoice?: string
  onRaw?: (value: string) => void
  onMethod?: (value: string) => void
  onSubmit?: () => void
}

export function ItemCard({
  item,
  stage,
  itemNumber,
  itemTotal,
  raw,
  method,
  recorded = false,
  readOnly = false,
  submitDisabled = false,
  markedScore,
  highlightChoice,
  onRaw,
  onMethod,
  onSubmit,
}: ItemCardProps) {
  const showChoices = stage === 'assisted'
  const showExample = stage === 'assisted' || stage === 'stage1'
  const showFormula = stage !== 'stage3'

  return (
    <article className="border border-rule bg-sheet p-4 sm:p-6">
      <div className="flex flex-wrap items-baseline justify-between gap-2">
        <p className="font-mono text-[11px] uppercase tracking-[0.18em] text-muted">
          {STAGE_LABELS[stage]} · item {itemNumber} of {itemTotal}
          {markedScore ? ` · marked ${markedScore}` : ''}
        </p>
        <p className="font-mono text-xs text-muted">{item.skill}</p>
      </div>
      <h2 className="mt-3 font-serif text-2xl leading-snug text-ink sm:text-3xl">{item.prompt}</h2>
      <div className="mt-4">
        <SupportStrip stage={stage} />
      </div>

      <div className="mt-5 grid gap-4 lg:grid-cols-[minmax(0,1.2fr)_minmax(0,0.8fr)]">
        <div>
          {showChoices && item.choices ? (
            <fieldset className="space-y-2">
              <legend className="mb-2 text-sm font-medium">Choose one answer</legend>
              {item.choices.map((choice) => {
                const selected = (highlightChoice ?? raw) === choice
                return (
                  <label
                    key={choice}
                    className={`flex cursor-pointer items-center gap-3 border px-3 py-2 ${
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
            <div className="space-y-3">
              <label className="block text-sm font-medium" htmlFor={`${item.id}-answer`}>
                Enter the answer
              </label>
              <input
                id={`${item.id}-answer`}
                value={raw}
                readOnly={readOnly}
                onChange={(event) => onRaw?.(event.target.value)}
                className="w-full border border-ink bg-paper px-3 py-2 font-mono text-lg"
                placeholder={item.answer.kind === 'fraction' ? 'e.g. 3/4 or 0.75' : 'e.g. 12'}
                autoComplete="off"
              />
              <label className="block text-sm font-medium" htmlFor={`${item.id}-method`}>
                Method used
              </label>
              <select
                id={`${item.id}-method`}
                value={method}
                disabled={readOnly}
                onChange={(event) => onMethod?.(event.target.value)}
                className="w-full border border-rule bg-paper px-3 py-2 text-sm"
              >
                <option value="">Select a method</option>
                {item.methods.map((entry) => (
                  <option key={entry} value={entry}>
                    {entry}
                  </option>
                ))}
              </select>
              <p className="text-xs text-muted">
                Scoring uses the numeric answer only. Equivalent forms such as 3/4, 0.75, and 75%
                are accepted where they match the item.
              </p>
            </div>
          )}

          {!readOnly && (
            <button
              type="button"
              onClick={onSubmit}
              disabled={submitDisabled}
              className="mt-4 border border-ink bg-ink px-4 py-2 text-sm text-sheet disabled:opacity-50"
            >
              Record answer
            </button>
          )}
          {recorded && (
            <p className="mt-3 font-mono text-sm text-good">Answer recorded. The key stays hidden until the ledger.</p>
          )}
        </div>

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
