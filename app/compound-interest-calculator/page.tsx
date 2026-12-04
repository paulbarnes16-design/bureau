import type { Metadata } from 'next'
import { LOCALES } from '@/lib/locales'
import LocalePage from '@/components/LocalePage'

const locale = LOCALES.uk

export const metadata: Metadata = {
  ...locale.metadata,
  alternates: {
    canonical: 'https://bureau.money/compound-interest-calculator',
    languages: {
      'en-GB': 'https://bureau.money/compound-interest-calculator',
      'en-US': 'https://bureau.money/us',
      'x-default': 'https://bureau.money/compound-interest-calculator',
    },
  },
}

export default function CompoundInterestPage() {
  return <LocalePage locale={locale} />
}
