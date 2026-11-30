import type { Metadata } from 'next'
import SiteShell from '@/components/SiteShell'
import { Card } from '@/components/ui'

export const metadata: Metadata = {
  title: 'Privacy Policy — Bureau',
  alternates: { canonical: 'https://bureau.money/privacy' },
  robots: { index: false },
}

export default function Privacy() {
  return (
    <SiteShell title="Privacy Policy" currentHref="/privacy" showTools={false}>
      <div className="lg:grid lg:grid-cols-12 lg:gap-x-[42px]">
      <Card className="lg:col-start-5 lg:col-span-8 text-body-small text-black">
        <p className="text-body-small text-subdued">Last updated: April 2026</p>
        <p>
          Bureau is a UK-based personal finance tool operated as a sole trader business.
        </p>

        <div className="space-y-8">
          <section>
            <h2 className="text-card-title mb-3">What we collect</h2>
            <p>
              Bureau does not use cookies and does not track you across other websites. We use PostHog Analytics to understand how people use Bureau — it is configured in memory-only mode, meaning no data is written to your device and no cookie consent is required. You can read about how PostHog works at{' '}
              <a href="https://posthog.com/privacy" className="underline">posthog.com/privacy</a>.
            </p>
            <p className="mt-3">
              When you use the calculator, the numbers you enter stay entirely in your browser. We do not store, transmit, or have access to any figures you input.
            </p>
          </section>

          <section>
            <h2 className="text-card-title mb-3">Affiliate links</h2>
            <p>
              Some links on Bureau are affiliate links. If you click one and open an account with a partner, we may earn a commission. This is at no cost to you. We only link to products we consider genuinely relevant and useful.
            </p>
          </section>

          <section>
            <h2 className="text-card-title mb-3">Your rights</h2>
            <p>
              Under UK GDPR you have the right to access, correct, or request deletion of any personal data we hold about you. As Bureau currently collects no personal data, there is nothing to access or delete.
            </p>
          </section>

          <section>
            <h2 className="text-card-title mb-3">Changes to this policy</h2>
            <p>
              We may update this policy from time to time. The date at the top of this page will always reflect the most recent version.
            </p>
          </section>
        </div>
      </Card>
      </div>
    </SiteShell>
  )
}
