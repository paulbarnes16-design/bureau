'use client'

import { useEffect, useState } from 'react'
import Link from 'next/link'
import { AnimatePresence, motion } from 'framer-motion'
import { MAIN_NAV } from '@/lib/tools'
import Tag from './Tag'

const ph = () => (window as { posthog?: { capture: (e: string, p?: object) => void } }).posthog

/**
 * Figma: Navigation (Default, Variant2 open, Variant3 mobile).
 * Site header: logo on the left, "statement analyser" and "calculators" (desktop) / "menu" (mobile) on the right.
 * On mobile the statement analyser is the first item in the menu.
 * Opening it expands the header in place and pushes the page down:
 * desktop adds a row of calculator names (Variant2); mobile adds a list of "<name> calculator" links (MobileOpen).
 */
export default function Navigation({ currentHref, showTools }: { currentHref?: string; showTools: boolean }) {
  const [open, setOpen] = useState(false)
  const onAnalyser = currentHref === '/' || !!currentHref?.startsWith('/statement-analyser')

  useEffect(() => {
    if (!open) return
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && setOpen(false)
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [open])

  return (
    <div className="py-4 lg:py-6">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <Link href="/" className="text-logo lowercase text-black">bureau</Link>
          <Tag variant="nav">Beta</Tag>
        </div>
        {showTools && (
          <div className="flex items-center gap-[45px]">
          {/* Figma 1322:1418: "statement analyser" (the home page) sits 45px left of "calculators" on desktop */}
          <Link
            href="/"
            aria-current={onAnalyser ? 'page' : undefined}
            className="hidden lg:block py-2 text-nav lowercase text-black hover:text-irn transition-colors"
          >
            statement analyser
          </Link>
          <button
            type="button"
            onClick={() => { setOpen((o) => !o); if (!open) ph()?.capture('menu_opened') }}
            className="relative flex items-center gap-1 py-2 text-nav text-black"
            aria-expanded={open}
            aria-controls="calculator-menu"
          >
            <span className="lg:hidden">menu</span>
            <span className="hidden lg:inline">calculators</span>
            <svg
              width="10" height="10" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden
              className={`hidden lg:block transition-transform duration-150 ${open ? 'rotate-90' : '-rotate-90'}`}
            >
              <path d="M10.25 1.75l-6 6 6 6" />
            </svg>
          </button>
          </div>
        )}
      </div>

      <AnimatePresence initial={false}>
        {showTools && open && (
          <motion.nav
            id="calculator-menu"
            aria-label="Calculators"
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.18, ease: 'easeInOut' }}
            className="overflow-hidden"
          >
            {/* Mobile: list, 8px below the header row, links 24px apart */}
            <ul className="lg:hidden flex flex-col gap-6 pt-4 pb-2">
              <li>
                <Link
                  href="/"
                  onClick={() => setOpen(false)}
                  aria-current={onAnalyser ? 'page' : undefined}
                  className="block text-nav !leading-[19px] lowercase text-black hover:text-irn transition-colors"
                >
                  statement analyser
                </Link>
              </li>
              {MAIN_NAV.map((t) => (
                <li key={t.href}>
                  <Link
                    href={t.href}
                    onClick={() => setOpen(false)}
                    aria-current={t.href === currentHref ? 'page' : undefined}
                    className="block text-nav !leading-[19px] lowercase text-black hover:text-irn transition-colors"
                  >
                    {t.name} calculator
                  </Link>
                </li>
              ))}
            </ul>
            {/* Desktop: one row of names, 24px below the header row, 48px apart */}
            <ul className="hidden lg:flex flex-wrap gap-x-12 gap-y-3 pt-6">
              {MAIN_NAV.map((t) => (
                <li key={t.href}>
                  <Link
                    href={t.href}
                    onClick={() => setOpen(false)}
                    aria-current={t.href === currentHref ? 'page' : undefined}
                    className="block text-nav lowercase text-black hover:text-irn transition-colors"
                  >
                    {t.name}
                  </Link>
                </li>
              ))}
            </ul>
          </motion.nav>
        )}
      </AnimatePresence>
    </div>
  )
}
