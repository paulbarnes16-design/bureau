import Link from 'next/link'
import MobileMenu from './MobileMenu'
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
        <div className="space-y-6">

          <header>
            <div className="flex items-center justify-between py-4 lg:py-6">
              <div className="flex items-center gap-[13px]">
                <Link href="/" className="font-wide text-[18px] lg:text-[16px] leading-none lowercase text-black">bureau</Link>
                <span className="px-1.5 py-0.5 bg-black text-background text-[9px] font-mono font-bold uppercase rounded-[3px] leading-none">
                  Beta
                </span>
              </div>
              {showTools && <MobileMenu currentHref={navHref} />}
            </div>
            {/*
              Preset pages (e.g. ISA) look exactly like their parent calculator: the header shows the
              parent's name, and the page's own title is kept only as the heading search engines read.
              Main pages show the short name; the full title stays as the heading search engines read.
            */}
            {showTools ? (
              <>
                {!(headingInPage && !isMainPage) && <h1 className="sr-only">{title}</h1>}
                <p className="hidden lg:block font-title font-black text-[28px] leading-tight text-black pt-1" aria-hidden>
                  {MAIN_NAV.find((t) => t.href === navHref)?.name ?? title}
                </p>
              </>
            ) : (
              <h1 className="font-title font-black text-[24px] lg:text-[28px] leading-tight text-black pt-1">{title}</h1>
            )}
          </header>

          {children}

          <div className="pt-4 pb-2 lg:grid lg:grid-cols-[minmax(320px,427px)_1fr] lg:gap-[42px]">
            <div className="lg:col-start-2 space-y-4">
              {showTools && (
                <nav aria-label="More calculators" className="text-[12px] font-ui text-black">
                  <ul className="flex flex-wrap gap-x-4 gap-y-1">
                    {TOOLS.filter((t) => t.href !== currentHref).map((t) => (
                      <li key={t.href}>
                        <Link href={t.href} className="underline hover:text-irn transition-colors">{t.title}</Link>
                      </li>
                    ))}
                  </ul>
                </nav>
              )}
              {reviewed && <p className="text-[12px] font-ui text-subdued">{reviewed}</p>}
              <p className="text-[12px] font-ui text-black leading-[1.3]">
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
