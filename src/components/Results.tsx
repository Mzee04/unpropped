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
            {showControl ? 'Back to this run' : 'Control Student (scoring sanity check)'}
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
          <p className="mt-2 text-xs text-muted">
            Wilson 95% interval{' '}
            <span className="font-mono">
              {formatPct(shown.assistedWilson.low, 0)} to {formatPct(shown.assistedWilson.high, 0)}
            </span>
            . The baseline is one item, so 1/1 spans about 21% to 100%.
          </p>
        </article>
        <article className="border border-rule bg-sheet p-4">
          <p className="font-mono text-[11px] uppercase tracking-wider text-muted">Unassisted</p>
          <p className="mt-2 font-mono text-4xl">
            {formatCount(shown.unassistedCorrect, shown.unassistedTotal)}
          </p>
          <p className="text-sm text-muted">
            {formatPct(shown.unassistedAccuracy)} across six items authored to match in skill and step count
          </p>
          <p className="mt-2 text-xs text-muted">
            Wilson 95% interval{' '}
            <span className="font-mono">
              {formatPct(shown.wilson.low, 0)} to {formatPct(shown.wilson.high, 0)}
            </span>
            . Six items is a small sample, so the interval is wide on purpose.
          </p>
        </article>
        <article className="border border-ink bg-chip p-4">
          <p className="font-mono text-[11px] uppercase tracking-wider text-muted">
            Protocol-level performance gap
          </p>
          <p className="mt-2 font-mono text-4xl">{formatGap(shown.gap)}</p>
          <p className="text-sm text-muted">
            Assisted rate minus unassisted rate for this protocol. With one assisted item, read it
            together with both Wilson intervals.
          </p>
        </article>
      </div>

      <p className="border border-rule bg-sheet px-4 py-3 text-sm">
        Uncertainty: assisted {formatCount(shown.assistedCorrect, shown.assistedTotal)} has Wilson 95%
        interval{' '}
        <span className="font-mono">
          {formatPct(shown.assistedWilson.low, 0)} to {formatPct(shown.assistedWilson.high, 0)}
        </span>
        ; unassisted {formatCount(shown.unassistedCorrect, shown.unassistedTotal)} has Wilson 95%
        interval{' '}
        <span className="font-mono">
          {formatPct(shown.wilson.low, 0)} to {formatPct(shown.wilson.high, 0)}
        </span>
        . The gap is a protocol-level performance gap, not a precise estimate of one learner's ability.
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
          Control Student (scoring sanity check): every answer here is authored as correct, so the
          ledger should read 100% assisted, 6/6 unassisted, and a 0 pp gap. It verifies that the
          scoring and ledger produce no gap when the answers stay correct; it is not a real learner
          group.
        </p>
      )}
    </section>
  )
}
