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
      <main className="mx-auto max-w-6xl px-4 py-6 sm:px-6">
        {tab === 'workbench' && <Workbench />}
        {tab === 'simulation' && <SimulationTab />}
        {tab === 'research' && <ResearchTab />}
      </main>
    </div>
  )
}
