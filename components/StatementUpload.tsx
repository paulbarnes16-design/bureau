'use client'

import { useEffect, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import { useRouter } from 'next/navigation'
import { AnimatePresence, motion } from 'framer-motion'
import { combine } from '@/lib/statement/analyse'
import { setStatements, useStatements, type Loaded } from '@/lib/statement/store'

const ph = () => (window as { posthog?: { capture: (e: string, p?: object) => void } }).posthog

/** A rounded count, so analytics never hold exact figures from someone's statement */
const bucket = (n: number) => (n < 50 ? '<50' : n < 200 ? '50-199' : n < 500 ? '200-499' : '500+')

export const RESULTS = '/statement-analyser/results'

function Cross({ className = '' }: { className?: string }) {
  return (
    <svg viewBox="0 0 16 16" className={`size-4 ${className}`} aria-hidden>
      <path d="M2 2l12 12M14 2L2 14" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
    </svg>
  )
}

/**
 * Figma 1613:936 "Add statements" lightbox. Files are read in the browser and kept in memory;
 * "Lets go" opens the results page once at least one has been read.
 */
export default function StatementUpload({ open, onClose }: { open: boolean; onClose: () => void }) {
  const router = useRouter()
  const { files, isDemo } = useStatements()
  const own = isDemo ? [] : files
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [dragging, setDragging] = useState(false)
  const inputRef = useRef<HTMLInputElement>(null)
  const [mounted, setMounted] = useState(false)

  useEffect(() => setMounted(true), [])

  useEffect(() => {
    if (!open) return
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') onClose() }
    const overflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    window.addEventListener('keydown', onKey)
    return () => { window.removeEventListener('keydown', onKey); document.body.style.overflow = overflow }
  }, [open, onClose])

  async function addFiles(list: FileList | File[]) {
    setError(null)
    setBusy(true)
    const { readStatement, StatementError } = await import('@/lib/statement/read-file')
    const loaded: Loaded[] = [...own]
    const errors: string[] = []
    let source = 'pdf'
    for (const file of Array.from(list)) {
      try {
        const r = await readStatement(file)
        source = r.source
        loaded.push({ name: file.name, transactions: r.transactions, matched: r.balanceMatched, checked: r.balanceChecked, minBalance: r.minBalance })
      } catch (e) {
        if (process.env.NODE_ENV !== 'production') console.error(e)
        const reason = e instanceof StatementError ? e.reason : 'error'
        errors.push(`${file.name}: ${e instanceof StatementError ? e.message : 'We couldn\'t read this file.'}`)
        ph()?.capture('statement_failed', { tool: 'statement', reason })
      }
    }
    setStatements({ files: loaded, isDemo: false })
    setBusy(false)
    if (errors.length) setError(errors.join(' '))
    if (loaded.length) {
      const chk = loaded.reduce((s, f) => s + f.checked, 0)
      const ok = loaded.reduce((s, f) => s + f.matched, 0)
      ph()?.capture('statement_analysed', {
        tool: 'statement',
        source,
        files: loaded.length,
        transactions: bucket(combine(loaded.map((f) => f.transactions)).length),
        balance_check: chk === 0 ? 'none' : ok / chk >= 0.95 ? 'pass' : 'partial',
      })
    }
  }

  const remove = (i: number) => setStatements({ files: own.filter((_, j) => j !== i), isDemo: false })
  const ready = own.length > 0 && !busy
  const go = () => {
    if (!ready) return
    onClose()
    router.push(RESULTS)
  }

  if (!mounted) return null
  return createPortal(
    <AnimatePresence>
      {open && (
        <motion.div
          className="ph-no-capture fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/70 sm:p-6"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onMouseDown={(e) => { if (e.target === e.currentTarget) onClose() }}
        >
          <motion.div
            role="dialog"
            aria-modal="true"
            aria-labelledby="add-statements-title"
            className="relative w-full sm:max-w-[978px] max-h-[92dvh] sm:h-[893px] sm:max-h-[calc(100dvh-48px)] overflow-hidden bg-elevated rounded-t-3xl sm:rounded-3xl ring-1 ring-black/[0.06] px-4 pt-6 pb-6 sm:px-[41px] sm:pt-[26px] sm:pb-11 flex flex-col"
            initial={{ y: 24, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            exit={{ y: 24, opacity: 0 }}
            transition={{ duration: 0.2 }}
          >
            {/* Short windows: the title and "Lets go" stay put, the drop box shrinks and the file list scrolls between them */}
            <div className="flex-shrink-0 flex items-start justify-between gap-4">
              <div>
                <h2 id="add-statements-title" className="text-subtitle-sm lg:text-subtitle text-black">Add statements</h2>
                <p className="text-body-small text-black mt-2">PDF or CSV. 2 or more works best :)</p>
              </div>
              <button type="button" onClick={onClose} aria-label="Close" className="mt-3 sm:mt-[17px] text-black hover:opacity-60">
                <Cross />
              </button>
            </div>

            <div className="flex-1 min-h-0 overflow-y-auto flex flex-col">
            <div
              onDragOver={(e) => { e.preventDefault(); setDragging(true) }}
              onDragLeave={() => setDragging(false)}
              onDrop={(e) => { e.preventDefault(); setDragging(false); if (e.dataTransfer.files.length) addFiles(e.dataTransfer.files) }}
              className={`mt-6 sm:mt-[30px] h-[240px] sm:h-[324px] min-h-[160px] rounded-2xl border-[3px] border-dashed bg-white flex flex-col items-center justify-center gap-6 transition-colors ${
                dragging ? 'border-[rgba(0,81,255,0.7)]' : 'border-[rgba(0,81,255,0.3)]'
              }`}
              aria-live="polite"
            >
              <p className="text-body-small text-black">{busy ? 'Reading…' : 'Drop files here or'}</p>
              <button
                type="button"
                onClick={() => inputRef.current?.click()}
                className="h-12 px-6 rounded-full bg-black text-white text-body-small-bold hover:opacity-80 transition-opacity"
              >
                Browse
              </button>
              <input
                ref={inputRef}
                type="file"
                accept=".pdf,.csv,.txt,application/pdf,text/csv"
                multiple
                className="hidden"
                onChange={(e) => { if (e.target.files?.length) addFiles(e.target.files); e.target.value = '' }}
              />
            </div>

            {error && <p className="flex-shrink-0 mt-3 text-body-small text-irn">{error}</p>}

            {own.length > 0 && (
              <ul className="flex-shrink-0 mt-7 flex flex-col gap-4">
                {own.map((f, i) => (
                  <li key={`${f.name}-${i}`} className="bg-black/[0.06] rounded px-4 py-3 flex items-center justify-between gap-4">
                    <span className="text-body-small-bold text-black truncate">{f.name}</span>
                    <button type="button" onClick={() => remove(i)} aria-label={`Remove ${f.name}`} className="flex-shrink-0 text-black hover:opacity-60">
                      <Cross />
                    </button>
                  </li>
                ))}
              </ul>
            )}
            </div>

            <div className="flex-shrink-0 pt-8 flex justify-center">
              <button
                type="button"
                onClick={go}
                disabled={!ready}
                className="h-12 px-6 rounded-full bg-black text-white text-body-small-bold hover:opacity-80 transition-opacity disabled:opacity-30 disabled:cursor-not-allowed"
              >
                Lets go →
              </button>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>,
    document.body,
  )
}
