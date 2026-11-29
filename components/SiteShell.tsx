import Link from 'next/link'
import HeaderNav from './HeaderNav'
import { MAIN_NAV, navHrefFor, SITE_URL, TOOLS } from '@/lib/tools'
import { buildBreadcrumbSchema } from '@/lib/schemas'

/**
 * Page frame shared by the calculator pages: header, page content,
 * "More calculators" links (UK pages) and the disclaimer footer.
 */
export default function SiteShell({
  title,
  schemas = [],
  currentHref,
  showTools = true,
  headingInPage = false,
  reviewed,
  children,
}: {
  title: string
  schemas?: object[]
  currentHref?: string
  showTools?: boolean
  /** The page renders its own visible <h1> (question pages), so the header doesn't add one */
  headingInPage?: boolean
  /** e.g. "Rules checked against GOV.UK on 14 October 2026" */
  reviewed?: string
  children: React.ReactNode
}) {
  const navHref = navHrefFor(currentHref)
  const isMainPage = MAIN_NAV.some((t) => t.href === currentHref)
  // Preset and question pages sit under a main calculator; tell Google about that hierarchy
  const parent = !isMainPage ? MAIN_NAV.find((t) => t.href === navHref) : undefined
  const allSchemas =
    parent && currentHref
      ? [
          ...schemas,
          buildBreadcrumbSchema([
            { name: parent.title, url: `${SITE_URL}${parent.href === '/' ? '/' : parent.href}` },
            { name: title, url: `${SITE_URL}${currentHref}` },
          ]),
        ]
      : schemas
  return (
    <>
      {allSchemas.map((schema, i) => (
        <script key={i} type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(schema) }} />
      ))}
      <div className="min-h-screen bg-background px-4 lg:px-10 pb-12">
        <div className="space-y-4 lg:space-y-10">

          {/* Mobile: only the nav stays pinned, with a solid background. Desktop: scrolls away. */}
          <header className="sticky top-0 z-30 -mx-4 px-4 bg-background lg:static lg:mx-0 lg:px-0 lg:-mb-4">
            <HeaderNav currentHref={navHref} showTools={showTools} />
          </header>

          {/*
            Preset pages (e.g. ISA) look exactly like their parent calculator: the visible title is the
            parent's, and the page's own title is kept only as the heading search engines read.
            Title: 18px on mobile, 24px on desktop (24px below the nav, 40px above the cards).
          */}
          <div>
            {showTools ? (
              <>
                {!(headingInPage && !isMainPage) && <h1 className="sr-only">{title}</h1>}
                <p className="font-wide text-[18px] leading-[1.2] lg:text-[24px] lg:leading-none text-black" aria-hidden>
                  {MAIN_NAV.find((t) => t.href === navHref)?.heading ?? title}
                </p>
              </>
            ) : (
              <h1 className="font-wide text-[18px] leading-[1.2] lg:text-[24px] lg:leading-none text-black">{title}</h1>
            )}
          </div>

          {children}

          <div className="pt-4 pb-2 lg:grid lg:grid-cols-12 lg:gap-x-[42px]">
            <div className="lg:col-start-5 lg:col-span-8 space-y-4">
              {showTools && (
                <nav aria-label="More calculators" className="text-[12px] leading-[1.3] font-mono text-black">
                  <ul className="flex flex-wrap gap-x-4 gap-y-1">
                    {TOOLS.filter((t) => t.href !== currentHref).map((t) => (
                      <li key={t.href}>
                        <Link href={t.href} className="underline hover:text-irn transition-colors">{t.title}</Link>
                      </li>
                    ))}
                  </ul>
                </nav>
              )}
              {reviewed && <p className="text-[12px] leading-[1.3] font-mono text-subdued">{reviewed}</p>}
              <p className="text-[12px] font-mono text-black leading-[1.3]">
                Bureau is for informational purposes only and is not financial advice. We may earn a commission from partner links.
                <br />
                <a href="/about" className="inline-block mt-3 font-sans font-semibold text-[13px] underline hover:text-irn transition-colors">About</a>
                {' · '}
                <a href="/privacy" className="font-sans font-semibold text-[13px] underline hover:text-irn transition-colors">Privacy Policy</a>
              </p>
            </div>
          </div>

        </div>
      </div>
    </>
  )
}
