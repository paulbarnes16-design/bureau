'use client'

import { useEffect, useRef, useState } from 'react'
import Link from 'next/link'
import { motion, AnimatePresence } from 'framer-motion'
import { MAIN_NAV } from '@/lib/tools'

const ph = () => (window as { posthog?: { capture: (e: string, p?: object) => void } }).posthog

/** "calculators" dropdown in the header, on every screen size. */
export default function MobileMenu({ currentHref }: { currentHref?: string }) {
  const [open, setOpen] = useState(false)
  const ref = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (!open) return
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && setOpen(false)
    const onClick = (e: MouseEvent) => { if (!ref.current?.contains(e.target as Node)) setOpen(false) }
    window.addEventListener('keydown', onKey)
    window.addEventListener('mousedown', onClick)
    return () => {
      window.removeEventListener('keydown', onKey)
      window.removeEventListener('mousedown', onClick)
    }
  }, [open])

  return (
    <div ref={ref} className="relative">
      <button
        type="button"
        onClick={() => { setOpen((o) => !o); if (!open) ph()?.capture('menu_opened') }}
        className={`flex items-center gap-1 py-2 font-mono text-[13px] text-black border-b ${open ? 'border-black' : 'border-transparent'}`}
        aria-expanded={open}
        aria-haspopup="true"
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

      <AnimatePresence>
        {open && (
          <motion.nav
            aria-label="Calculators"
            initial={{ opacity: 0, y: -4 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -4 }}
            transition={{ duration: 0.15 }}
            className="absolute right-0 top-full mt-2 z-40 w-56 bg-elevated rounded-2xl shadow-card p-2"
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
  )
}
