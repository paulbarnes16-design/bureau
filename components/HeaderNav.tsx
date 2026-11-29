'use client'

import { useEffect, useRef, useState } from 'react'
import Link from 'next/link'
import { AnimatePresence, motion } from 'framer-motion'
import { MAIN_NAV } from '@/lib/tools'

const ph = () => (window as { posthog?: { capture: (e: string, p?: object) => void } }).posthog

/**
 * Site header: logo on the left, "calculators" (desktop) / "menu" (mobile) on the right.
 * On desktop, opening it adds a second row listing the calculators (Figma navigation).
 * On mobile, it opens a small card under "menu" instead.
 */
export default function HeaderNav({ currentHref, showTools }: { currentHref?: string; showTools: boolean }) {
  const [open, setOpen] = useState(false)
  const menuRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (!open) return
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && setOpen(false)
    // Mobile card: tapping anywhere else closes it
    const onDown = (e: MouseEvent) => {
      if (window.innerWidth < 1024 && !menuRef.current?.contains(e.target as Node)) setOpen(false)
    }
    window.addEventListener('keydown', onKey)
    window.addEventListener('mousedown', onDown)
    return () => {
      window.removeEventListener('keydown', onKey)
      window.removeEventListener('mousedown', onDown)
    }
  }, [open])

  return (
    <div className="py-4 lg:py-6">
      <div className="flex items-end lg:items-center justify-between">
        <div className="flex items-center gap-2">
          <Link href="/" className="font-wide text-[12px] leading-none lowercase text-black">bureau</Link>
          <span className="px-1.5 py-px bg-black text-background text-[9px] font-mono font-bold uppercase rounded-[3px] leading-[13px] lg:leading-normal">
            Beta
          </span>
        </div>
        {showTools && (
          <div ref={menuRef} className="relative">
          <button
            type="button"
            onClick={() => { setOpen((o) => !o); if (!open) ph()?.capture('menu_opened') }}
            className="relative flex items-center gap-1 py-2 font-mono text-[13px] leading-[19px] text-black"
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
            {open && <span className="lg:hidden absolute left-0 right-0 bottom-0 h-px bg-black" aria-hidden />}
          </button>

          {/* Mobile: card under "menu" */}
          <AnimatePresence>
            {open && (
              <motion.nav
                aria-label="Calculators"
                initial={{ opacity: 0, y: -4 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -4 }}
                transition={{ duration: 0.15 }}
                className="lg:hidden absolute right-0 top-full mt-2 z-40 w-56 bg-elevated rounded-2xl shadow-card p-2"
              >
                <ul>
                  {MAIN_NAV.map((t) => (
                    <li key={t.href}>
                      <Link
                        href={t.href}
                        onClick={() => setOpen(false)}
                        aria-current={t.href === currentHref ? 'page' : undefined}
                        className={`block px-3 py-2.5 rounded-lg font-mono text-[13px] lowercase hover:bg-elevated-2 ${
                          t.href === currentHref ? 'text-black underline underline-offset-4' : 'text-black'
                        }`}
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
            className="hidden lg:block overflow-hidden"
          >
            <ul className="flex flex-wrap gap-x-12 gap-y-3 pt-6">
              {MAIN_NAV.map((t) => (
                <li key={t.href}>
                  <Link
                    href={t.href}
                    onClick={() => setOpen(false)}
                    aria-current={t.href === currentHref ? 'page' : undefined}
                    className="block font-mono text-[13px] leading-[19px] lowercase text-black hover:text-irn transition-colors"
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
