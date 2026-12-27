import { useState } from 'react'
import { LiveProtocol } from './LiveProtocol'
import { Replay } from './Replay'

type Mode = 'replay' | 'live'

export function Workbench() {
  const [mode, setMode] = useState<Mode>('replay')
  const [replayToken, setReplayToken] = useState(0)

  return (
    <div className="space-y-3 sm:space-y-5">
      <div className="flex flex-col gap-2 border border-rule bg-sheet p-2 sm:flex-row sm:gap-3 sm:p-4 sm:items-center sm:justify-between sm:p-4">
        <div>
          <p className="font-serif text-base text-ink sm:text-xl">
            See what a 100 looks like when the help is taken away.
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => {
              setMode('replay')
              setReplayToken((value) => value + 1)
            }}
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
      {/* Both modes stay mounted so switching between them keeps a live run in progress. */}
      <div hidden={mode !== 'replay'}>
        <Replay restartToken={replayToken} />
      </div>
      <div hidden={mode !== 'live'}>
        <LiveProtocol />
      </div>
    </div>
  )
}
