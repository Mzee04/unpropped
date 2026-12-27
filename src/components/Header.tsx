export type TabId = 'workbench' | 'simulation' | 'research'

const TABS: { id: TabId; label: string }[] = [
  { id: 'workbench', label: 'Workbench' },
  { id: 'simulation', label: 'Evaluation' },
  { id: 'research', label: 'Research' },
]

type HeaderProps = {
  tab: TabId
  onTab: (tab: TabId) => void
}

export function Header({ tab, onTab }: HeaderProps) {
  return (
    <header className="border-b border-rule bg-sheet">
      <div className="mx-auto flex max-w-6xl flex-col gap-2 px-4 py-2 sm:flex-row sm:items-end sm:justify-between sm:gap-4 sm:px-6 sm:py-4">
        <div>
          <p className="font-mono text-[11px] uppercase tracking-[0.22em] text-muted">
            ConstructEd 2026 · measurement instrument
          </p>
          <h1 className="font-serif text-2xl tracking-tight text-ink sm:text-4xl">Unpropped</h1>
          <p className="mt-1 hidden max-w-xl text-sm text-muted sm:block">
            Assisted versus unassisted grade discrepancy, with a stepwise support ledger.
            Zero LLM. Zero login. Zero backend.
          </p>
        </div>
        <nav className="flex flex-wrap gap-2" aria-label="Primary">
          {TABS.map((entry) => {
            const active = entry.id === tab
            return (
              <button
                key={entry.id}
                type="button"
                onClick={() => onTab(entry.id)}
                className={`border px-3 py-1.5 text-sm ${
                  active
                    ? 'border-ink bg-ink text-sheet'
                    : 'border-rule bg-paper text-ink hover:border-ink'
                }`}
              >
                {entry.label}
              </button>
            )
          })}
        </nav>
      </div>
    </header>
  )
}
