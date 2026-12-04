import type { Metadata } from 'next'
import SiteShell from '@/components/SiteShell'
import StatementResults from '@/components/StatementResults'

// Results depend on statements held in the browser, so there's nothing here for search engines
export const metadata: Metadata = {
  title: 'Your statement results | bureau.money',
  robots: { index: false, follow: false },
}

export default function StatementResultsPage() {
  return (
    <SiteShell title="Your statement results" currentHref="/statement-analyser/results" hideTitle simpleFooter>
      <StatementResults />
    </SiteShell>
  )
}
