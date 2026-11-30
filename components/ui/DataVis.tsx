'use client'

import { useState } from 'react'
import Card from './Card'
import SectionTitle from './SectionTitle'
import TabBar from './TabBar'

const ph = () => (window as { posthog?: { capture: (e: string, p?: object) => void } }).posthog

/**
 * Figma: DataVis.
 * Mobile: one "Analysis" card with a Graph / Table TabBar.
 * Desktop: separate "Graph" and "Table" cards.
 */
export default function DataVis({ tool, graph, table }: { tool: string; graph: React.ReactNode; table: React.ReactNode }) {
  const [tab, setTab] = useState<'graph' | 'table'>('graph')
  return (
    <>
      <Card className="lg:hidden">
        <SectionTitle title="Analysis" />
        <TabBar
          options={[{ value: 'graph', label: 'Graph' }, { value: 'table', label: 'Table' }]}
          value={tab}
          onChange={(t) => { setTab(t); ph()?.capture('analysis_tab_switched', { tab: t, tool }) }}
        />
        <div>{tab === 'graph' ? graph : table}</div>
      </Card>
      <Card className="hidden lg:flex">
        <SectionTitle title="Graph" />
        <div>{graph}</div>
      </Card>
      <Card className="hidden lg:flex">
        <SectionTitle title="Table" />
        <div>{table}</div>
      </Card>
    </>
  )
}
