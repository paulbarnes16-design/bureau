import Link from 'next/link'
import { TOOLS } from '@/lib/tools'

/**
 * Figma: Footer. Disclaimer in "Body Small" and links in "Body Small Bold", 12px apart.
 * The site also lists the other calculators (internal links for search) and when the rules were checked;
 * those aren't in the Figma component yet.
 */
export default function Footer({ currentHref, showTools = true, reviewed, simple = false }: { currentHref?: string; showTools?: boolean; reviewed?: string; simple?: boolean }) {
  // simple: statement analyser pages. Full width from the left edge, without the calculator links.
  return (
    <footer className={simple ? '' : 'lg:grid lg:grid-cols-12 lg:gap-x-[42px]'}>
      <div className={`${simple ? '' : 'lg:col-start-5 lg:col-span-8'} flex flex-col gap-3 py-4`}>
        {showTools && !simple && (
          <nav aria-label="More calculators" className="text-body-small text-black">
            <ul className="flex flex-wrap gap-x-4 gap-y-1">
              {TOOLS.filter((t) => t.href !== currentHref).map((t) => (
                <li key={t.href}>
                  <Link href={t.href} className="underline hover:text-irn transition-colors">{t.title}</Link>
                </li>
              ))}
            </ul>
          </nav>
        )}
        {reviewed && <p className="text-body-small text-subdued">{reviewed}</p>}
        <p className="text-body-small text-black">
          Bureau is for informational purposes only and is not financial advice. We may earn a commission from partner links.
        </p>
        <p className="text-body-small-bold text-black flex gap-4">
          <a href="/about" className="hover:text-irn transition-colors">About</a>
          <a href="/privacy" className="hover:text-irn transition-colors">Privacy Policy</a>
        </p>
      </div>
    </footer>
  )
}
