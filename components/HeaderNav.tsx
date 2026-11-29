'use client'

import { useEffect, useState } from 'react'
import Link from 'next/link'
import { AnimatePresence, motion } from 'framer-motion'
import { MAIN_NAV } from '@/lib/tools'

const ph = () => (window as { posthog?: { capture: (e: string, p?: object) => void } }).posthog

/**
 * Site header: logo on the left, "calculators" (desktop) / "menu" (mobile) on the right.
 * Opening it adds a second row listing the calculators, as in the Figma navigation.
 */
export default function HeaderNav({ currentHref, showTools }: { currentHref?: string; showTools: boolean }) {
  const [open, setOpen] = useState(false)

  useEffect(() => {
    if (!open) return
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && setOpen(false)
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [open])

  return (
    <div className="py-4 lg:py-6">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-[13px]">
          <Link href="/" className="font-wide text-[18px] lg:text-[16px] leading-none lowercase text-black">bureau</Link>
          <span className="px-1.5 py-0.5 bg-black text-background text-[9px] font-mono font-bold uppercase rounded-[3px] leading-none">
            Beta
          </span>
        </div>
        {showTools && (
          <button
            type="button"
            onClick={() => { setOpen((o) => !o); if (!open) ph()?.capture('menu_opened') }}
            className="relative flex items-center gap-1 py-2 font-mono text-[13px] leading-none text-black"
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
            {open && <span className="absolute left-0 right-0 -bottom-[3px] h-[2px] bg-black" aria-hidden />}
          </button>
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
            <ul className="flex flex-wrap gap-x-6 gap-y-3 lg:gap-x-12 pt-6 lg:pt-10">
              {MAIN_NAV.map((t) => (
                <li key={t.href}>
                  <Link
                    href={t.href}
                    onClick={() => setOpen(false)}
                    aria-current={t.href === currentHref ? 'page' : undefined}
                    className="font-mono text-[13px] leading-none lowercase text-black hover:text-irn transition-colors"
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
