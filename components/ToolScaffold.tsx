'use client'

import { useState } from 'react'
import { DataVis, FAQs, Inputs, InputsSheet, ResultsSummary, type RelatedLink } from './ui'
import type { MobilePage } from './ui/ResultsSummary'
import type { FaqItem } from '@/lib/schemas'

const ph = () => (window as { posthog?: { capture: (e: string, p?: object) => void } }).posthog

/**
 * Calculator page layout, built only from the component library (components/ui):
 * Inputs on the left (an InputsSheet on mobile), then ResultsSummary, DataVis and FAQs on the 12-column grid.
 */
export default function ToolScaffold({
  tool,
  hasInput,
  inputs,
  mobileStats,
  mobilePages,
  desktopStats,
  summary,
  chart,
  table,
  faqs,
  onEngage,
  heading,
  tag,
  howItWorks,
  related,
}: {
  tool: string
  hasInput: boolean
  /** Input fields; `bare` is true inside the mobile sheet */
  inputs: (bare: boolean) => React.ReactNode
  mobileStats: React.ReactNode
  /** Mobile results in swipeable pages (compound interest only) */
  mobilePages?: MobilePage[]
  desktopStats: React.ReactNode
  summary: React.ReactNode
  chart: React.ReactNode
  table: React.ReactNode
  faqs: FaqItem[]
  onEngage: () => void
  /** Question pages: the question, shown as the page heading until the user changes a value */
  heading?: string
  /** Tag next to the results title, e.g. "Inflation adjusted" */
  tag?: string
  howItWorks?: FaqItem[]
  related?: RelatedLink[]
}) {
  const [sheetOpen, setSheetOpen] = useState(false)

  const openSheet = () => {
    setSheetOpen(true)
    ph()?.capture('input_sheet_opened', { tool })
    onEngage()
  }

  return (
    <>
      <div className="lg:grid lg:grid-cols-12 lg:gap-x-[42px] lg:items-start">
        <div className="hidden lg:block lg:col-span-4">
          <Inputs>{inputs(false)}</Inputs>
        </div>

        <div className="space-y-4 lg:space-y-10 min-w-0 lg:col-span-8">
          <ResultsSummary
            title={hasInput ? 'Results' : heading ?? 'Example'}
            titleAs={heading ? 'h1' : 'h2'}
            tag={tag}
            mobileValues={mobileStats}
            mobilePages={mobilePages}
            desktopValues={desktopStats}
            summary={summary}
            onCalculate={openSheet}
          />
          <DataVis tool={tool} graph={chart} table={table} />
          <FAQs items={faqs} related={related} />
          {howItWorks && <FAQs title="How it works" items={howItWorks} />}
        </div>
      </div>

      <InputsSheet open={sheetOpen} onClose={() => setSheetOpen(false)}>{inputs(true)}</InputsSheet>
    </>
  )
}
