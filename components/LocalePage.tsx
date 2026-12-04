import Calculator from './Calculator'
import SiteShell from './SiteShell'
import { HOW_IT_WORKS, RELATED } from '@/lib/how-it-works'
import type { LocaleConfig } from '@/lib/locales'

export default function LocalePage({ locale }: { locale: LocaleConfig }) {
  const isUK = locale.currency.code === 'GBP'
  return (
    <SiteShell
      title="Compound Interest Calculator"
      schemas={[locale.appSchema, locale.faqSchema]}
      currentHref={isUK ? '/compound-interest-calculator' : '/us'}
      showTools={isUK}
    >
      <Calculator
        defaultInputs={{ currency: locale.currency }}
        faqs={locale.faqs}
        howItWorks={HOW_IT_WORKS.compound}
        related={isUK ? RELATED['/compound-interest-calculator'] : undefined}
      />
    </SiteShell>
  )
}
