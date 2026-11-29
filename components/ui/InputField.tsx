'use client'

import { useState } from 'react'
import FieldTitle from './FieldTitle'

/** Figma: InputField = FieldTitle + Input (FieldTitle carries the 4px gap). */
export default function InputField({ label, help, hint, children }: { label: string; help?: string; hint?: React.ReactNode; children: React.ReactNode }) {
  return (
    <div>
      <FieldTitle label={label} help={help} />
      {children}
      {hint}
    </div>
  )
}

/** Hint under a field: "Marginal Reg" (Fraktion Mono 11), grey; magenta when it's a warning. */
export function FieldHint({ children, warn = false }: { children: React.ReactNode; warn?: boolean }) {
  return <p className={`text-marginal mt-1 ${warn ? 'text-irn' : 'text-subdued'}`}>{children}</p>
}

/** Figma: Input. No fill, 16% border, 8px corners, 48px tall, "Body Small" (Monument Normal 13/1.3). */
const inputCls = 'w-full bg-transparent ring-1 ring-inset ring-black/[0.16] rounded-lg h-12 text-body-small text-black outline-none focus:ring-black/[0.30] transition-colors'

export function CurrencyInput({
  value,
  onChange,
  symbol,
  step = 100,
}: {
  value: number
  onChange: (v: number) => void
  symbol: string
  step?: number
}) {
  const [editing, setEditing] = useState(false)
  const [draft, setDraft] = useState('')

  const handleArrow = (dir: 1 | -1) => {
    const next = Math.max(0, value + dir * step)
    onChange(next)
    setDraft(String(next))
    setEditing(true)
  }

  return (
    <div className="relative">
      <span className="absolute left-4 top-1/2 -translate-y-1/2 text-body-small text-black pointer-events-none select-none leading-none">{symbol}</span>
      <input
        type="text"
        inputMode="numeric"
        value={editing ? draft : value.toLocaleString('en-GB')}
        className={`${inputCls} pl-7 pr-4`}
        onFocus={(e) => { setEditing(true); setDraft(String(value)); const t = e.currentTarget; setTimeout(() => t.select(), 0) }}
        onBlur={() => {
          setEditing(false)
          const n = Number(draft.replace(/,/g, ''))
          if (!isNaN(n) && n >= 0) onChange(n)
        }}
        onKeyDown={(e) => {
          if (e.key === 'Enter') e.currentTarget.blur()
          if (e.key === 'ArrowUp') { e.preventDefault(); handleArrow(1) }
          if (e.key === 'ArrowDown') { e.preventDefault(); handleArrow(-1) }
        }}
        onChange={(e) => { const v = e.target.value.replace(/[^\d]/g, ''); setDraft(v) }}
      />
    </div>
  )
}

export function PercentInput({
  value,
  onChange,
  max = 100,
}: {
  value: number
  onChange: (v: number) => void
  /** Rates above this are capped, so the maths can't overflow */
  max?: number
}) {
  const [editing, setEditing] = useState(false)
  const [draft, setDraft] = useState('')

  const handleArrow = (dir: 1 | -1) => {
    const next = Math.round(Math.min(max, Math.max(0, value + dir * 0.1)) * 10) / 10
    onChange(next)
    setDraft(String(next))
    setEditing(true)
  }

  return (
    <div className="relative">
      <input
        type="text"
        inputMode="decimal"
        value={editing ? draft : String(value)}
        className={`${inputCls} pl-4 pr-8`}
        onFocus={(e) => { setEditing(true); setDraft(String(value)); const t = e.currentTarget; setTimeout(() => t.select(), 0) }}
        onBlur={() => {
          setEditing(false)
          const n = Number(draft)
          if (!isNaN(n) && n >= 0) onChange(Math.min(n, max))
        }}
        onKeyDown={(e) => {
          if (e.key === 'Enter') e.currentTarget.blur()
          if (e.key === 'ArrowUp') { e.preventDefault(); handleArrow(1) }
          if (e.key === 'ArrowDown') { e.preventDefault(); handleArrow(-1) }
        }}
        onChange={(e) => { const v = e.target.value.replace(/[^\d.]/g, ''); setDraft(v) }}
      />
      <span className="absolute right-4 top-1/2 -translate-y-1/2 text-body-small text-black pointer-events-none select-none">%</span>
    </div>
  )
}

export function DurationInput({
  value,
  onChange,
  unit,
  max = 100,
}: {
  value: number
  onChange: (v: number) => void
  unit: 'years' | 'months'
  /** Largest number of years accepted (months are always 0–11) */
  max?: number
}) {
  const limit = unit === 'months' ? 11 : max
  const [editing, setEditing] = useState(false)
  const [draft, setDraft] = useState('')

  const displayNum = editing ? (parseInt(draft, 10) || value) : value
  const suffix = unit === 'years'
    ? `year${displayNum !== 1 ? 's' : ''}`
    : `month${displayNum !== 1 ? 's' : ''}`

  return (
    <div className="relative">
      <input
        type="text"
        inputMode="numeric"
        value={editing ? draft : String(value)}
        className={`${inputCls} pl-4 pr-14`}
        onFocus={(e) => { setEditing(true); setDraft(String(value)); const t = e.currentTarget; setTimeout(() => t.select(), 0) }}
        onBlur={() => {
          setEditing(false)
          const n = parseInt(draft, 10)
          if (!isNaN(n) && n >= 0) onChange(Math.min(n, limit))
        }}
        onKeyDown={(e) => {
          if (e.key === 'Enter') e.currentTarget.blur()
          if (e.key === 'ArrowUp' || e.key === 'ArrowDown') {
            e.preventDefault()
            const dir = e.key === 'ArrowUp' ? 1 : -1
            const next = Math.max(0, Math.min(value + dir, limit))
            onChange(next)
            setDraft(String(next))
            setEditing(true)
          }
        }}
        onChange={(e) => { const v = e.target.value.replace(/[^\d]/g, ''); setDraft(v) }}
      />
      <span className="absolute right-4 top-1/2 -translate-y-1/2 text-body-small text-black pointer-events-none select-none">{suffix}</span>
    </div>
  )
}

