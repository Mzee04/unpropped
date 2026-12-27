import type { StageId } from '../types'

const SUPPORTS = [
  { id: 'choices', label: 'Answer choices' },
  { id: 'example', label: 'Worked example' },
  { id: 'formula', label: 'Formula card' },
] as const

function isOn(stage: StageId, support: (typeof SUPPORTS)[number]['id']): boolean {
  if (stage === 'assisted') return true
  if (stage === 'stage1') return support !== 'choices'
  if (stage === 'stage2') return support === 'formula'
  return false
}

export function SupportStrip({ stage }: { stage: StageId }) {
  return (
    <ul className="grid gap-2 sm:grid-cols-3">
      {SUPPORTS.map((support) => {
        const on = isOn(stage, support.id)
        return (
          <li
            key={support.id}
            className={`border px-3 py-2 text-sm ${
              on ? 'border-ink bg-chip text-ink' : 'border-rule bg-paper text-muted line-through'
            }`}
          >
            <span className="font-mono text-[11px] uppercase tracking-wider">
              {on ? 'On' : 'Off'}
            </span>
            <div>{support.label}</div>
          </li>
        )
      })}
    </ul>
  )
}
