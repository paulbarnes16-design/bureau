import Navigation from './ui/Navigation'
import Footer from './ui/Footer'
import { MAIN_NAV, navHrefFor, SITE_URL } from '@/lib/tools'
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
  hideTitle = false,
  simpleFooter = false,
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
  /** The page draws its own hero (statement analyser), so the title row is kept only for search engines */
  hideTitle?: boolean
  /** Statement analyser pages: footer runs full width, without the calculator links */
  simpleFooter?: boolean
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
            { name: parent.title, url: `${SITE_URL}${parent.href}` },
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
          <header className="sticky top-0 z-30 -mx-4 px-4 bg-background lg:static lg:mx-0 lg:px-0 -mb-2 lg:-mb-6">
            <Navigation currentHref={navHref} showTools={showTools} />
          </header>

          {/*
            Preset pages (e.g. ISA) look exactly like their parent calculator: the visible title is the
            parent's, and the page's own title is kept only as the heading search engines read.
            Spacing from Figma. Mobile: nav, 8px, title, 24px, cards. Desktop: nav, 16px, title, 40px, cards.
            (The list's 16px / 40px gaps, less the header's negative margin, plus the title's bottom padding.)
          */}
          {hideTitle ? (
            <h1 className="sr-only">{title}</h1>
          ) : (
          <div className="pb-2 lg:pb-0">
            {showTools ? (
              <>
                {!(headingInPage && !isMainPage) && <h1 className="sr-only">{title}</h1>}
                <p className="text-subtitle-sm lg:text-subtitle text-black" aria-hidden>
                  {MAIN_NAV.find((t) => t.href === navHref)?.heading ?? title}
                </p>
              </>
            ) : (
              <h1 className="text-subtitle-sm lg:text-subtitle text-black">{title}</h1>
            )}
          </div>
          )}

          {children}

          <Footer currentHref={currentHref} showTools={showTools} reviewed={reviewed} simple={simpleFooter} />

        </div>
      </div>
    </>
  )
}
