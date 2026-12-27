import { useState } from 'react'
import { LiveProtocol } from './LiveProtocol'
import { Replay } from './Replay'

type Mode = 'replay' | 'live'

export function Workbench() {
  const [mode, setMode] = useState<Mode>('replay')

  return (
    <div className="space-y-5">
      <div className="flex flex-col gap-3 border border-rule bg-sheet p-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <p className="font-mono text-[11px] uppercase tracking-[0.18em] text-muted">First screen</p>
          <p className="text-sm text-muted">
            The workbench is the landing page. Start with the seeded replay, or take the help away yourself.
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => setMode('replay')}
            className={`border px-3 py-2 text-sm ${
              mode === 'replay' ? 'border-ink bg-ink text-sheet' : 'border-rule bg-paper'
            }`}
          >
            Fire it for me
          </button>
          <button
            type="button"
            onClick={() => setMode('live')}
            className={`border px-3 py-2 text-sm ${
              mode === 'live' ? 'border-ink bg-ink text-sheet' : 'border-rule bg-paper'
            }`}
          >
            Take the help away
          </button>
        </div>
      </div>
      {mode === 'replay' ? <Replay /> : <LiveProtocol />}
    </div>
  )
}
