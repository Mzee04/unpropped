import { useState } from 'react'
import { Header, type TabId } from './components/Header'
import { ResearchTab } from './components/ResearchTab'
import { SimulationTab } from './components/SimulationTab'
import { Workbench } from './components/Workbench'

export default function App() {
  const [tab, setTab] = useState<TabId>('workbench')

  return (
    <div className="min-h-svh bg-paper text-ink">
      <Header tab={tab} onTab={setTab} />
      <main className="mx-auto max-w-6xl px-3 py-3 sm:px-6 sm:py-6">
        {/* Tabs stay mounted and are hidden, so switching tabs never wipes a run in progress. */}
        <div hidden={tab !== 'workbench'}>
          <Workbench />
        </div>
        <div hidden={tab !== 'simulation'}>
          <SimulationTab />
        </div>
        <div hidden={tab !== 'research'}>
          <ResearchTab />
        </div>
      </main>
    </div>
  )
}
