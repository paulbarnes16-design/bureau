'use client'

import { useEffect, useId, useRef, useState } from 'react'
import { FIELD_HELP } from '@/lib/field-help'
import Popover from './Popover'

const ph = () => (window as { posthog?: { capture: (e: string, p?: object) => void } }).posthog

/** Figma: FieldTitle. Label in "Marginal Reg" (Fraktion Mono 11) with a "?" that shows a Popover on hover (tap on touch screens). */
export default function FieldTitle({ label, help }: { label: string; help?: string }) {
  const text = help ?? FIELD_HELP[label]
  const [open, setOpen] = useState(false)
  const ref = useRef<HTMLDivElement>(null)
  const id = useId()

  useEffect(() => {
    if (!open) return
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && setOpen(false)
    const onDown = (e: MouseEvent) => { if (!ref.current?.contains(e.target as Node)) setOpen(false) }
    window.addEventListener('keydown', onKey)
    window.addEventListener('mousedown', onDown)
    return () => {
      window.removeEventListener('keydown', onKey)
      window.removeEventListener('mousedown', onDown)
    }
  }, [open])

  return (
    <div
      ref={ref}
      className="relative flex items-center gap-1 py-0.5 mb-1"
      onMouseLeave={() => setOpen(false)}
    >
      <span className="text-marginal text-black">{label}</span>
      {text && (
        <button
          type="button"
          onMouseEnter={() => { if (!open) { setOpen(true); ph()?.capture('field_help_opened', { field: label }) } }}
          onFocus={() => setOpen(true)}
          onBlur={() => setOpen(false)}
          onClick={() => { setOpen((o) => !o); if (!open) ph()?.capture('field_help_opened', { field: label }) }}
          className="size-3 rounded-full border border-black flex items-center justify-center font-ui font-bold text-[8px] leading-none text-black hover:bg-black hover:text-white transition-colors"
          aria-label={`What is ${label.toLowerCase()}?`}
          aria-expanded={open}
          aria-controls={id}
        >
          ?
        </button>
      )}
      <Popover id={id} open={open && !!text} title={label} text={text ?? ''} />
    </div>
  )
}

