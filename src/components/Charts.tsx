import type { ArchetypeId } from '../types'
import type { ArchetypeSummary, GapBin } from '../lib/simulation'

const COLORS: Record<ArchetypeId, string> = {
  understands: '#2c5a3c',
  leans: '#8c3a2f',
  guesses: '#6b6256',
  slips: '#3d4f6f',
}

const LABELS: Record<ArchetypeId, string> = {
  understands: 'Understands',
  leans: 'Leans on Supports',
  guesses: 'Guesses',
  slips: 'Careless Slips',
}

function Legend({ items }: { items: { color: string; label: string }[] }) {
  return (
    <ul className="mt-2 flex flex-wrap gap-x-4 gap-y-1 text-xs text-muted">
      {items.map((item) => (
        <li key={item.label} className="flex items-center gap-1.5">
          <span className="inline-block h-2.5 w-2.5" style={{ background: item.color }} />
          {item.label}
        </li>
      ))}
    </ul>
  )
}

export function GapChart({ bins }: { bins: GapBin[] }) {
  const width = 640
  const height = 280
  const padLeft = 48
  const padRight = 16
  const padTop = 18
  const padBottom = 58
  const maxCount = Math.max(1, ...bins.flatMap((bin) => Object.values(bin.counts)))
  const plotWidth = width - padLeft - padRight
  const plotHeight = height - padTop - padBottom
  const groupWidth = plotWidth / bins.length
  const keys: ArchetypeId[] = ['understands', 'leans', 'guesses', 'slips']
  const ticks = [0, Math.round(maxCount / 2), maxCount]

  return (
    <div>
      <svg viewBox={`0 0 ${width} ${height}`} className="h-auto w-full" role="img" aria-label="Distribution of assisted versus unassisted gaps">
        {ticks.map((tick) => {
          const y = padTop + plotHeight - (plotHeight * tick) / maxCount
          return (
            <g key={tick}>
              <line x1={padLeft} y1={y} x2={width - padRight} y2={y} stroke="#e7dcc8" />
              <text x={padLeft - 8} y={y + 4} textAnchor="end" fontSize="13" fill="#6b6256">
                {tick}
              </text>
            </g>
          )
        })}
        <text x={14} y={padTop + plotHeight / 2} fontSize="13" fill="#6b6256" transform={`rotate(-90 14 ${padTop + plotHeight / 2})`}>
          Students
        </text>
        {bins.map((bin, index) => {
          const x0 = padLeft + index * groupWidth
          return (
            <g key={bin.label}>
              {keys.map((key, keyIndex) => {
                const barWidth = Math.max(3, groupWidth / 5.2)
                const value = bin.counts[key]
                const barHeight = (plotHeight * value) / maxCount
                return (
                  <rect
                    key={key}
                    x={x0 + 2 + keyIndex * barWidth}
                    y={padTop + plotHeight - barHeight}
                    width={barWidth - 1}
                    height={barHeight}
                    fill={COLORS[key]}
                  />
                )
              })}
              <text x={x0 + groupWidth / 2} y={height - 32} textAnchor="middle" fontSize="12" fill="#6b6256">
                {bin.label}
              </text>
            </g>
          )
        })}
        <text x={padLeft + plotWidth / 2} y={height - 10} textAnchor="middle" fontSize="13" fill="#6b6256">
          Gap, percentage points
        </text>
      </svg>
      <Legend items={keys.map((key) => ({ color: COLORS[key], label: LABELS[key] }))} />
    </div>
  )
}

export function DropChart({ summaries }: { summaries: ArchetypeSummary[] }) {
  const width = 640
  const height = 280
  const padLeft = 52
  const padRight = 16
  const padTop = 18
  const padBottom = 64
  const maxDrop = Math.max(0.2, ...summaries.flatMap((row) => [row.observedDrop1, row.observedDrop2, row.observedDrop3, 0]))
  const plotWidth = width - padLeft - padRight
  const plotHeight = height - padTop - padBottom
  const groupWidth = plotWidth / summaries.length
  const ticks = [0, maxDrop / 2, maxDrop]
  const dropColors = ['#6b6256', '#8c3a2f', '#1c1915']

  return (
    <div>
      <svg viewBox={`0 0 ${width} ${height}`} className="h-auto w-full" role="img" aria-label="Observed stage drops by archetype">
        {ticks.map((tick) => {
          const y = padTop + plotHeight - (plotHeight * tick) / maxDrop
          return (
            <g key={tick}>
              <line x1={padLeft} y1={y} x2={width - padRight} y2={y} stroke="#e7dcc8" />
              <text x={padLeft - 8} y={y + 4} textAnchor="end" fontSize="13" fill="#6b6256">
                {Math.round(tick * 100)}%
              </text>
            </g>
          )
        })}
        {summaries.map((summary, index) => {
          const drops = [summary.observedDrop1, summary.observedDrop2, summary.observedDrop3]
          const x0 = padLeft + index * groupWidth + groupWidth / 2 - 30
          return (
            <g key={summary.id}>
              {drops.map((drop, dropIndex) => {
                const barWidth = 16
                const clipped = Math.max(0, drop)
                const barHeight = (plotHeight * clipped) / maxDrop
                return (
                  <rect
                    key={dropIndex}
                    x={x0 + dropIndex * (barWidth + 4)}
                    y={padTop + plotHeight - barHeight}
                    width={barWidth}
                    height={barHeight}
                    fill={dropColors[dropIndex]}
                  />
                )
              })}
              <text x={padLeft + index * groupWidth + groupWidth / 2} y={height - 34} textAnchor="middle" fontSize="12" fill="#6b6256">
                {summary.label}
              </text>
            </g>
          )
        })}
        <text x={padLeft + plotWidth / 2} y={height - 10} textAnchor="middle" fontSize="13" fill="#6b6256">
          Observed drop after each removal
        </text>
      </svg>
      <Legend
        items={[
          { color: dropColors[0], label: 'Drop 1: choices off' },
          { color: dropColors[1], label: 'Drop 2: worked example off' },
          { color: dropColors[2], label: 'Drop 3: formula card off' },
        ]}
      />
    </div>
  )
}
