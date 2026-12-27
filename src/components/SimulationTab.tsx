import { useMemo, useState } from 'react'
import { formatPct } from '../lib/format'
import { DEFAULT_SEED, runSimulation } from '../lib/simulation'
import { DropChart, GapChart } from './Charts'

export function SimulationTab() {
  const [seed, setSeed] = useState(DEFAULT_SEED)
  const result = useMemo(() => runSimulation(seed), [seed])

  return (
    <div className="space-y-5">
      <section className="border border-rule bg-sheet p-5">
        <p className="font-mono text-[11px] uppercase tracking-[0.18em] text-muted">Evaluation</p>
        <h2 className="font-serif text-3xl">1,000-student protocol simulation</h2>
        <p className="mt-2 max-w-3xl text-sm leading-6 text-muted">
          Deterministic browser-side simulation with a seeded PRNG. Four labeled archetypes, 250
          students each. This is an instrument check, not classroom evidence.
        </p>
        <div className="mt-4 flex flex-wrap items-center gap-3">
          <p className="font-mono text-sm">Seed {result.seed}</p>
          <button
            type="button"
            onClick={() => setSeed((value) => value + 1)}
            className="border border-ink bg-ink px-3 py-1.5 text-sm text-sheet"
          >
            Re-run with new seed
          </button>
        </div>
      </section>

      <section className="border border-rule bg-sheet p-4">
        <h3 className="font-serif text-2xl">Archetype summary</h3>
        <div className="mt-3 space-y-3 md:hidden">
          {result.summaries.map((row) => (
            <div key={row.id} className="border border-rule bg-paper p-3 text-sm">
              <p className="font-medium">{row.label}</p>
              <p className="mt-1 font-mono">Assisted {formatPct(row.meanAssisted, 1)}</p>
              <p className="font-mono">Unassisted {formatPct(row.meanUnassisted, 1)}</p>
              <p className="font-mono">Mean gap {formatPct(row.meanGap, 1)}</p>
              <p className="font-mono">
                Drops {formatPct(row.observedDrop1, 1)} · {formatPct(row.observedDrop2, 1)} · {formatPct(row.observedDrop3, 1)}
              </p>
            </div>
          ))}
        </div>
        <div className="mt-3 hidden overflow-x-auto md:block">
          <table className="w-full border-collapse text-left text-sm">
            <thead>
              <tr className="border-b border-rule font-mono text-[11px] uppercase tracking-wider text-muted">
                <th className="py-2 pr-3">Archetype</th>
                <th className="py-2 pr-3">Assisted</th>
                <th className="py-2 pr-3">Unassisted</th>
                <th className="py-2 pr-3">Mean gap</th>
                <th className="py-2 pr-3">Drop 1</th>
                <th className="py-2 pr-3">Drop 2</th>
                <th className="py-2">Drop 3</th>
              </tr>
            </thead>
            <tbody>
              {result.summaries.map((row) => (
                <tr key={row.id} className="border-b border-rule/70">
                  <td className="py-2 pr-3">{row.label}</td>
                  <td className="py-2 pr-3 font-mono">{formatPct(row.meanAssisted, 1)}</td>
                  <td className="py-2 pr-3 font-mono">{formatPct(row.meanUnassisted, 1)}</td>
                  <td className="py-2 pr-3 font-mono">{formatPct(row.meanGap, 1)}</td>
                  <td className="py-2 pr-3 font-mono">{formatPct(row.observedDrop1, 1)}</td>
                  <td className="py-2 pr-3 font-mono">{formatPct(row.observedDrop2, 1)}</td>
                  <td className="py-2 font-mono">{formatPct(row.observedDrop3, 1)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      <section className="grid gap-4">
        <article className="border border-rule bg-sheet p-4">
          <h3 className="font-serif text-xl">Assisted vs unassisted gaps</h3>
          <p className="mt-1 text-sm text-muted">
            Each cluster is a gap bin. Bar height is the number of simulated students in that bin.
          </p>
          <GapChart bins={result.gapBins} />
        </article>
        <article className="border border-rule bg-sheet p-4">
          <h3 className="font-serif text-xl">Observed stage drops</h3>
          <p className="mt-1 text-sm text-muted">
            Bars are sequential observed drops after choices, worked example, and formula card come off.
          </p>
          <DropChart summaries={result.summaries} />
        </article>
      </section>

      <section className="border border-rule bg-sheet p-4">
        <h3 className="font-serif text-xl">False-gap rate on Understands</h3>
        <p className="mt-2 font-mono text-3xl">{formatPct(result.understandsFalseGapRate, 1)}</p>
        <p className="mt-2 text-sm text-muted">
          Share of Understands students whose assisted-unassisted gap is at least 25 percentage
          points. A well-behaved control group should rarely open a large gap.
        </p>
      </section>

      <section className="border border-ink bg-chip p-4">
        <h3 className="font-serif text-xl">Honest limits</h3>
        <ul className="mt-3 list-disc space-y-2 pl-5 text-sm leading-6">
          <li>These 18 unassisted items, plus 3 assisted baselines, are not the ACT.</li>
          <li>Simulated students are not real classroom learners.</li>
          <li>Fixed removal order yields observed drops, not independent causal attribution.</li>
          <li>Unpropped measures support-dependent score discrepancy, not full college readiness.</li>
        </ul>
      </section>
    </div>
  )
}
