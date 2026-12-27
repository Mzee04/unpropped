import { conceptById, itemById } from '../data/items'
import { formatCount, formatGap, formatPct } from '../lib/format'
import type { SessionResult } from '../types'

type ResultsProps = {
  result: SessionResult
  title: string
  showControl: boolean
  control: SessionResult
  onToggleControl: () => void
  onReset?: () => void
}

export function Results({
  result,
  title,
  showControl,
  control,
  onToggleControl,
  onReset,
}: ResultsProps) {
  const shown = showControl ? control : result
  const concept = conceptById(shown.conceptId)

  return (
    <section className="space-y-4">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <p className="font-mono text-[11px] uppercase tracking-[0.18em] text-muted">{title}</p>
          <h2 className="font-serif text-3xl">{concept.name}</h2>
        </div>
        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={onToggleControl}
            className={`border px-3 py-1.5 text-sm ${
              showControl ? 'border-ink bg-ink text-sheet' : 'border-rule bg-sheet'
            }`}
          >
            {showControl ? 'Showing control student' : 'Inspect control student'}
          </button>
          {onReset && (
            <button type="button" onClick={onReset} className="border border-rule bg-sheet px-3 py-1.5 text-sm">
              Run again
            </button>
          )}
        </div>
      </div>

      <div className="grid gap-3 md:grid-cols-3">
        <article className="border border-rule bg-sheet p-4">
          <p className="font-mono text-[11px] uppercase tracking-wider text-muted">Assisted</p>
          <p className="mt-2 font-mono text-4xl">{formatPct(shown.assistedAccuracy)}</p>
          <p className="text-sm text-muted">
            {formatCount(shown.assistedCorrect, shown.assistedTotal)} with all three supports on
          </p>
        </article>
        <article className="border border-rule bg-sheet p-4">
          <p className="font-mono text-[11px] uppercase tracking-wider text-muted">Unassisted</p>
          <p className="mt-2 font-mono text-4xl">
            {formatCount(shown.unassistedCorrect, shown.unassistedTotal)}
          </p>
          <p className="text-sm text-muted">{formatPct(shown.unassistedAccuracy)} across six matched items</p>
        </article>
        <article className="border border-ink bg-chip p-4">
          <p className="font-mono text-[11px] uppercase tracking-wider text-muted">Gap</p>
          <p className="mt-2 font-mono text-4xl">{formatGap(shown.gap)}</p>
          <p className="text-sm text-muted">Assisted rate minus unassisted rate</p>
        </article>
      </div>

      <p className="border border-rule bg-sheet px-4 py-3 text-sm">
        Concept-level uncertainty for all six unassisted items: Wilson 95% interval{' '}
        <span className="font-mono">
          {formatPct(shown.wilson.low, 0)} to {formatPct(shown.wilson.high, 0)}
        </span>
        . Six items is a small sample, so the interval is wide on purpose. This line covers the
        whole concept, not a single stage.
      </p>

      <article className="border border-rule bg-sheet p-4">
        <h3 className="font-serif text-2xl">Stepwise support ledger</h3>
        <p className="mt-1 text-sm text-muted">
          Removal order is fixed: choices, then worked example, then formula card. Each stage drop
          is an observed sequential drop, not an independent causal share.
        </p>
        <div className="mt-4 space-y-3 md:hidden">
          {shown.ledger.map((row) => (
            <div key={row.stage} className="border border-rule bg-paper p-3 text-sm">
              <p className="font-medium">{row.label}</p>
              <p className="mt-1 text-muted">{row.supports}</p>
              <p className="mt-2 font-mono">
                Score {formatCount(row.correct, row.total)} · {formatPct(row.accuracy)}
              </p>
              <p className="font-mono">
                Observed drop {row.observedDrop === null ? '—' : formatGap(row.observedDrop)}
              </p>
            </div>
          ))}
        </div>
        <div className="mt-4 hidden overflow-x-auto md:block">
          <table className="w-full border-collapse text-left text-sm">
            <thead>
              <tr className="border-b border-rule font-mono text-[11px] uppercase tracking-wider text-muted">
                <th className="py-2 pr-3">Stage</th>
                <th className="py-2 pr-3">Supports still on</th>
                <th className="py-2 pr-3">Score</th>
                <th className="py-2">Observed drop</th>
              </tr>
            </thead>
            <tbody>
              {shown.ledger.map((row) => (
                <tr key={row.stage} className="border-b border-rule/70">
                  <td className="py-2 pr-3">{row.label}</td>
                  <td className="py-2 pr-3 text-muted">{row.supports}</td>
                  <td className="py-2 pr-3 font-mono">
                    {formatCount(row.correct, row.total)} · {formatPct(row.accuracy)}
                  </td>
                  <td className="py-2 font-mono">
                    {row.observedDrop === null ? '—' : formatGap(row.observedDrop)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </article>

      <article className="border border-rule bg-sheet p-4">
        <h3 className="font-serif text-xl">Item record</h3>
        <ul className="mt-3 divide-y divide-rule">
          {shown.attempts.map((attempt) => {
            const item = itemById(attempt.itemId)
            return (
              <li key={attempt.itemId} className="flex flex-wrap items-baseline justify-between gap-2 py-2 text-sm">
                <span>{item.prompt}</span>
                <span className="font-mono">
                  {attempt.raw || '—'} · {attempt.correct ? 'correct' : 'incorrect'} · key {item.answer.display}
                </span>
              </li>
            )
          })}
        </ul>
      </article>

      {showControl && (
        <p className="border border-good/40 bg-sheet px-4 py-3 text-sm">
          Control Student (Understands) scores 100% assisted and 6/6 unassisted on the same
          protocol. The instrument does not open a gap when the answers stay correct after supports
          come off.
        </p>
      )}
    </section>
  )
}
