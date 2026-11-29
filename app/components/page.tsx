import type { Metadata } from 'next'
import LibraryShowcase from './LibraryShowcase'

export const metadata: Metadata = {
  title: 'Component library | bureau.money',
  robots: { index: false, follow: false },
}

/** Internal reference: every component in components/ui, rendered live. Mirrors the Figma "Components" page. */
export default function ComponentsPage() {
  return <LibraryShowcase />
}
