'use client'

import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import Link from 'next/link'
import { Card, PrimaryButton, SecondaryButton, SectionTitle } from './ui'
import StatementUpload from './StatementUpload'
import { analyse, combine, type CategoryTotal, type RegularPayment } from '@/lib/statement/analyse'
import { actionFor } from '@/lib/statement/cancel'
import type { Category } from '@/lib/statement/merchants'
import { useStatements } from '@/lib/statement/store'
import type { Transaction } from '@/lib/statement/types'

const money = (n: number, dp = 0) =>
  `${n < 0 ? '−' : ''}£${Math.abs(n).toLocaleString('en-GB', { minimumFractionDigits: dp, maximumFractionDigits: dp })}`
const pence = (n: number) => money(n, 2)

const FREQ_LABEL = { weekly: 'Weekly', monthly: 'Monthly', quarterly: 'Quarterly', yearly: 'Yearly', once: 'Seen once' } as const

/** Brand logos, keyed by the names in merchants.ts. Anything else shows its initial. */
const LOGOS: Record<string, string> = {
  Netflix: 'netflix',
  Spotify: 'spotify',
  'Disney+': 'disney-plus',
  EE: 'ee',
  'Virgin Media': 'virgin-media',
  Dropbox: 'dropbox',
  'YouTube Premium': 'youtube',
  Apple: 'icloud',
}

function Logo({ name, size }: { name: string; size: 16 | 32 }) {
  const file = LOGOS[name]
  const box = size === 32 ? 'size-8' : 'size-4'
  if (file) {
    // eslint-disable-next-line @next/next/no-img-element
    return <img src={`/statement/logos/${file}.png`} alt="" width={size} height={size} className={`${box} rounded-full object-cover flex-shrink-0`} />
  }
  // No logo: the initial on a pale tint of one of the site's colours, picked from the name so it never changes
  const colour = INITIAL_COLOURS[[...name].reduce((h, c) => (h * 31 + c.charCodeAt(0)) >>> 0, 0) % INITIAL_COLOURS.length]
  return (
    <span
      className={`${box} rounded-full flex items-center justify-center flex-shrink-0 font-[family-name:var(--font-ui)] font-bold ${size === 32 ? 'text-[13px]' : 'text-[8px]'}`}
      style={{ background: `${colour}29`, color: colour }}
      aria-hidden
    >
      {name.charAt(0).toUpperCase()}
    </span>
  )
}

/** Magenta, Navy, Amber, Green, Cyan */
const INITIAL_COLOURS = ['#F13B68', '#32344D', '#FFA100', '#6ECA27', '#43D3FF']

/** Figma date strip labels sit evenly across the line, so each third covers its own span of days */
const STOPS = [1, 14, 21, 28]
function dayPosition(day: number) {
  const d = Math.min(Math.max(day, 1), 28)
  const seg = d <= 14 ? 0 : d <= 21 ? 1 : 2
  return ((seg + (d - STOPS[seg]) / (STOPS[seg + 1] - STOPS[seg])) / 3) * 100
}

const ordinal = (n: number) => {
  const t = n % 100
  if (t >= 11 && t <= 13) return `${n}th`
  return `${n}${({ 1: 'st', 2: 'nd', 3: 'rd' } as Record<number, string>)[n % 10] ?? 'th'}`
}
const payDay = (p: RegularPayment) => Number(p.payments[p.payments.length - 1].date.slice(8, 10))

/** Which payment is highlighted, and whether it came from the strip (shows the small card) or the list */
type Highlight = { key: string; from: 'strip' | 'list' } | null

/** Mouse hover highlights; a tap (touch) picks it, and tapping elsewhere clears it (see StatementResults) */
const isTouch = (e: React.MouseEvent) => {
  const t = (e.nativeEvent as PointerEvent).pointerType
  return t === 'touch' || t === 'pen'
}

function DateStrip({ payments, highlight, setHighlight }: { payments: RegularPayment[]; highlight: Highlight; setHighlight: (h: Highlight) => void }) {
  return (
    <div>
      <div className="relative h-4 mx-2">
        {payments.map((p) => {
          const day = payDay(p)
          const pos = dayPosition(day)
          const active = highlight?.key === p.key
          const faded = highlight && !active
          // Near the ends the card lines up with the logo's edge so it stays inside the card
          const align = pos < 12 ? 'left-0' : pos > 88 ? 'right-0' : 'left-1/2 -translate-x-1/2'
          return (
            <button
              key={p.key}
              type="button"
              aria-label={`${p.name}, ${pence(p.amount)}, goes out on the ${ordinal(day)}`}
              className={`absolute top-0 -translate-x-1/2 rounded-full transition-[transform,opacity] duration-150 outline-none focus-visible:ring-2 focus-visible:ring-black focus-visible:ring-offset-2 ${active ? 'z-10 scale-125' : ''} ${faded ? 'opacity-30' : ''}`}
              style={{ left: `${pos}%` }}
              onPointerEnter={(e) => { if (e.pointerType === 'mouse') setHighlight({ key: p.key, from: 'strip' }) }}
              onPointerLeave={(e) => { if (e.pointerType === 'mouse') setHighlight(null) }}
              onFocus={() => setHighlight({ key: p.key, from: 'strip' })}
              onBlur={() => setHighlight(null)}
              onClick={(e) => { if (isTouch(e)) setHighlight({ key: p.key, from: 'strip' }) }}
            >
              <Logo name={p.name} size={16} />
              {active && highlight?.from === 'strip' && (
                <span role="tooltip" className={`absolute bottom-full mb-2 ${align} w-max max-w-[240px] bg-elevated rounded-2xl shadow-card px-4 py-3 text-left pointer-events-none`}>
                  <span className="block text-body-small-bold text-black">{p.name}</span>
                  <span className="block text-body-small text-subdued">{pence(p.amount)} · goes out on the {ordinal(day)}</span>
                </span>
              )}
            </button>
          )
        })}
      </div>
      <div className="mt-1 h-px bg-black/[0.16] rounded-full" aria-hidden />
      <div className="relative h-4 mt-1 mx-2" aria-hidden>
        {STOPS.map((d) => (
          <span key={d} className="absolute -translate-x-1/2 text-marginal text-black" style={{ left: `${dayPosition(d)}%` }}>{d}</span>
        ))}
      </div>
    </div>
  )
}

function PaymentRow({ p, highlight, setHighlight }: { p: RegularPayment; highlight: Highlight; setHighlight: (h: Highlight) => void }) {
  const action = actionFor(p.name, p.category, p.payments[0]?.description)
  const active = highlight?.key === p.key
  return (
    <li
      className={`flex items-center gap-3 min-h-[38px] -mx-2 px-2 rounded-lg transition-colors duration-150 ${active ? 'bg-black/[0.04]' : ''}`}
      onPointerEnter={(e) => { if (e.pointerType === 'mouse') setHighlight({ key: p.key, from: 'list' }) }}
      onPointerLeave={(e) => { if (e.pointerType === 'mouse') setHighlight(null) }}
      onClick={(e) => { if (isTouch(e)) setHighlight({ key: p.key, from: 'list' }) }}
    >
      <Logo name={p.name} size={32} />
      <div className="min-w-0 flex-1 flex flex-col gap-0.5">
        <p className="text-body-small-bold text-black truncate">{p.name}</p>
        <p className="text-body-small text-black">{FREQ_LABEL[p.frequency]}</p>
      </div>
      {/* Figma SubListItem: figures and the Cancel / Switch pill, 24px apart */}
      <div className="flex items-center gap-3 sm:gap-6 flex-shrink-0">
        <div className="text-right flex flex-col gap-0.5">
          <p className="text-body-small-bold text-black tabular-nums">{pence(p.amount)}</p>
          <p className="text-marginal text-black whitespace-nowrap">{money(p.yearlyCost)} per year</p>
        </div>
        <a
          href={action.url}
          target="_blank"
          rel="noopener noreferrer"
          title={action.note}
          aria-label={`${action.label} ${p.name}`}
          className="rounded-full bg-black/[0.06] px-3 py-1 text-marginal-bold text-black whitespace-nowrap hover:bg-black/[0.12] transition-colors"
        >
          {action.label}
        </a>
      </div>
    </li>
  )
}

/**
 * Every transaction read, as a CSV made in the browser: nothing is sent anywhere.
 * Descriptions starting with = + - @ get a leading ' so spreadsheets don't run them as formulas.
 */
function exportTransactions(txs: Transaction[]) {
  const cell = (v: string) => {
    const safe = /^[=+\-@]/.test(v) ? `'${v}` : v
    return /[",\n]/.test(safe) ? `"${safe.replace(/"/g, '""')}"` : safe
  }
  const rows = ['Date,Description,Amount,Balance', ...txs.map((t) => [t.date, cell(t.description), t.amount.toFixed(2), t.balance?.toFixed(2) ?? ''].join(','))]
  const url = URL.createObjectURL(new Blob([rows.join('\n')], { type: 'text/csv' }))
  try {
    const a = document.createElement('a')
    a.href = url
    a.download = 'statement-transactions.csv'
    a.click()
  } finally {
    setTimeout(() => URL.revokeObjectURL(url), 100)
  }
}

/** Touch screens: tapping outside the area clears what a tap highlighted */
function useTapAway(ref: React.RefObject<HTMLElement | null>, on: boolean, clear: () => void) {
  useEffect(() => {
    if (!on) return
    const away = (e: PointerEvent) => { if (ref.current && !ref.current.contains(e.target as Node)) clear() }
    document.addEventListener('pointerdown', away)
    return () => document.removeEventListener('pointerdown', away)
  }, [ref, on, clear])
}

/** Bills left out of the Subscriptions list */
const NOT_SWITCHABLE: Category[] = ['councilTax', 'water', 'housing']

const RING_COLOURS = ['#F13B68', '#32344D', '#FFA100', '#6ECA27', '#43D3FF']

/** Figma Spending ring: the four biggest categories plus everything else, with round-capped gaps */
function SpendingRing({ spending }: { spending: CategoryTotal[] }) {
  const [active, setActive] = useState<number | null>(null)
  const ref = useRef<HTMLDivElement>(null)
  useTapAway(ref, active !== null, () => setActive(null))
  const sorted = [...spending].filter((s) => s.monthly > 0).sort((a, b) => b.monthly - a.monthly)
  const parts = sorted.length > 5
    ? [...sorted.slice(0, 4).map((s) => ({ label: s.label, value: s.monthly })), { label: 'Everything else', value: sorted.slice(4).reduce((t, s) => t + s.monthly, 0) }]
    : sorted.map((s) => ({ label: s.label, value: s.monthly }))
  const monthly = parts.reduce((t, p) => t + p.value, 0)

  // Figma: the chart area is 529px tall with a ~400px ring
  const C = 264.5
  const R = 200
  const STROKE = 12
  const GAP = parts.length > 1 ? 7 : 0 // degrees between segments, before the round caps
  const point = (deg: number, r: number) => {
    const rad = ((deg - 90) * Math.PI) / 180
    return [C + r * Math.cos(rad), C + r * Math.sin(rad)]
  }
  let angle = GAP / 2
  const arcs = parts.map((p, i) => {
    const sweep = Math.max((p.value / monthly) * 360 - GAP, 0.5)
    const start = angle
    const end = angle + sweep
    angle = end + GAP
    const [x1, y1] = point(start, R)
    const [x2, y2] = point(end, R)
    const mid = (start + end) / 2
    const [lx, ly] = point(mid, R + 30)
    return {
      d: `M ${x1} ${y1} A ${R} ${R} 0 ${sweep > 180 ? 1 : 0} 1 ${x2} ${y2}`,
      colour: RING_COLOURS[i],
      label: p.label,
      lx,
      ly,
      anchor: (Math.abs(lx - C) < 20 ? 'middle' : lx > C ? 'start' : 'end') as 'middle' | 'start' | 'end',
    }
  })

  const pct = (v: number) => `${(v / (C * 2)) * 100}%`
  // Hover with a mouse, tap on touch screens, Tab with a keyboard
  const handlers = (i: number) => ({
    onPointerEnter: (e: React.PointerEvent) => { if (e.pointerType === 'mouse') setActive(i) },
    onPointerLeave: (e: React.PointerEvent) => { if (e.pointerType === 'mouse') setActive(null) },
    onFocus: () => setActive(i),
    onBlur: () => setActive(null),
    onClick: (e: React.MouseEvent) => { if (isTouch(e)) setActive(i) },
  })
  const fade = (i: number) => (active !== null && active !== i ? 'opacity-30' : '')
  const current = active !== null ? parts[active] : null
  const shift = { start: 'translate(0, -50%)', end: 'translate(-100%, -50%)', middle: 'translate(-50%, -50%)' }

  return (
    <div ref={ref} className="flex-1 flex flex-col items-center justify-center gap-4">
      {/* Labels keep 100px either side on bigger screens, so the ring shrinks rather than labels leaving the card. Text stays 13px. */}
      <div className="w-full sm:px-[100px] flex justify-center">
        <div className="relative w-full max-w-[529px]">
          <svg viewBox="0 0 529 529" className="block w-full" role="img" aria-label={`Spending of ${money(monthly)} a month: ${parts.map((p) => `${p.label} ${money(p.value)}`).join(', ')}`}>
            {parts.length === 1 ? (
              <circle cx={C} cy={C} r={R} fill="none" stroke={RING_COLOURS[0]} strokeWidth={STROKE} />
            ) : (
              arcs.map((a, i) => (
                <g key={a.label} {...handlers(i)} className="cursor-pointer">
                  <path d={a.d} fill="none" stroke={a.colour} strokeWidth={active === i ? 18 : STROKE} strokeLinecap="round" className={`transition-[stroke-width,opacity] duration-150 ${fade(i)}`} />
                  {/* Wider invisible stroke so the thin segment is easy to hover or tap */}
                  <path d={a.d} fill="none" stroke="transparent" strokeWidth={40} pointerEvents="stroke" />
                </g>
              ))
            )}
          </svg>
          {arcs.map((a, i) => (
            <button
              key={a.label}
              type="button"
              aria-label={`${a.label}: ${money(parts[i].value)} a month, ${Math.round((parts[i].value / monthly) * 100)}% of spending`}
              {...handlers(i)}
              className={`hidden sm:block absolute w-max max-w-[100px] rounded text-body-small-bold text-black outline-none focus-visible:ring-2 focus-visible:ring-black focus-visible:ring-offset-2 ${a.anchor === 'end' ? 'text-right' : a.anchor === 'middle' ? 'text-center' : 'text-left'}`}
              style={{ left: pct(a.lx), top: pct(a.ly), transform: shift[a.anchor] }}
            >
              {a.label}
            </button>
          ))}
          <div className="absolute inset-0 flex flex-col items-center justify-center text-center text-body-small text-black pointer-events-none" aria-live="polite">
            {current ? (
              <>
                <strong>{current.label}</strong>
                <span>{money(current.value)} per month</span>
                <span>{Math.round((current.value / monthly) * 100)}% of spending</span>
              </>
            ) : (
              <>
                <strong>{money(monthly)} per month.</strong>
                <span>{money(monthly * 12)} per year</span>
              </>
            )}
          </div>
        </div>
      </div>
      {/* Phones: labels outside the ring would run off the screen, so they're listed underneath */}
      <ul className="sm:hidden w-full flex flex-col gap-1">
        {arcs.map((a, i) => (
          <li key={a.label}>
            <button
              type="button"
              {...handlers(i)}
              className={`w-full -mx-2 px-2 py-1 rounded-lg flex items-center gap-2 text-left text-body-small text-black transition-colors ${active === i ? 'bg-black/[0.04]' : ''}`}
              style={{ width: 'calc(100% + 16px)' }}
            >
              <span className="size-2.5 rounded-full flex-shrink-0" style={{ background: a.colour }} />
              <span className="flex-1">{a.label}</span>
              <span className="tabular-nums">{money(parts[i].value)}</span>
            </button>
          </li>
        ))}
      </ul>
    </div>
  )
}

/** Figma example: a black strip pinned to the bottom of the window */
function ExampleBanner() {
  return (
    <div className="fixed inset-x-0 bottom-0 z-40 h-12 bg-black px-4 lg:px-[160px] flex items-center justify-between" aria-hidden>
      {[0, 1, 2, 3].map((i) => (
        <span key={i} className="contents">
          {i > 0 && <span className={`font-[family-name:var(--font-wide)] font-bold text-[24px] leading-none text-[#f2f2f2] translate-y-1 ${i > 1 ? 'hidden sm:inline' : ''}`}>*</span>}
          <span className={`font-[family-name:var(--font-wide)] font-bold text-[15px] text-[#f2f2f2] ${i > 1 ? 'hidden sm:inline' : ''}`}>Example</span>
        </span>
      ))}
    </div>
  )
}

/**
 * Results for the statements read in the Add statements lightbox (Figma 1613:767), or the example (Figma 1661:2356).
 * They're only held in memory, so a refresh or a new tab has nothing to show and sends people back to upload.
 */
export default function StatementResults() {
  const { files, isDemo } = useStatements()
  const [uploadOpen, setUploadOpen] = useState(false)
  const [highlight, setHighlight] = useState<Highlight>(null)
  const subsRef = useRef<HTMLElement>(null)
  const clearHighlight = useCallback(() => setHighlight(null), [])
  useTapAway(subsRef, highlight !== null, clearHighlight)

  const transactions = useMemo(() => combine(files.map((f) => f.transactions)), [files])
  const a = useMemo(() => (transactions.length ? analyse(transactions) : null), [transactions])

  if (!a) {
    return (
      <div className="max-w-[805px] mx-auto w-full">
        <h1 className="text-subtitle-sm lg:text-subtitle text-black mb-4 lg:mb-10">Results</h1>
        <Card>
          <SectionTitle title="No statements loaded" />
          <p className="text-body-small text-black">Statements are only kept while the page is open, so they&apos;re gone after a refresh. Add them again to see your results.</p>
          <Link href="/"><PrimaryButton>Upload statements</PrimaryButton></Link>
        </Card>
      </div>
    )
  }

  // Regular payments you can cancel or switch. Council tax and water can't be, and rent and mortgage would swamp the totals.
  const subs = a.regular.filter((p) => (p.kind === 'subscription' || p.kind === 'bill') && !NOT_SWITCHABLE.includes(p.category))
  const monthly = subs.reduce((s, p) => s + p.monthlyCost, 0)
  const yearly = subs.reduce((s, p) => s + p.yearlyCost, 0)
  // The example uses the same cards as real results (asked for, rather than Figma 1661:2356's bare layout)
  const card = 'bg-elevated rounded-2xl shadow-card flex flex-col gap-6 p-4 lg:p-6'

  return (
    // ph-no-capture: analytics never record clicks or text in here
    <div className={`ph-no-capture ${isDemo ? 'pb-16' : ''}`}>
      {/* The page's h1 is kept for screen readers by SiteShell */}
      <p className="text-subtitle-sm lg:text-subtitle text-black" aria-hidden>{isDemo ? 'Example results' : 'Results'}</p>

      <div className="mt-6 lg:mt-[41px] grid grid-cols-1 lg:grid-cols-2 gap-4 lg:gap-10 items-start">
        <section ref={subsRef} className={card}>
          <div className="flex items-center justify-between gap-4">
            <div className="flex flex-col gap-1">
              <h2 className="text-card-title !leading-[22px] text-black">Subscriptions</h2>
              <p className="text-body-small text-black flex flex-wrap gap-x-1">
                <strong>{money(monthly)} per month</strong>
                <span>{money(yearly)} per year</span>
              </p>
            </div>
            <button
              type="button"
              onClick={() => setUploadOpen(true)}
              className="h-10 px-[19px] rounded-full bg-white ring-1 ring-inset ring-black/[0.16] text-body-small-bold text-black whitespace-nowrap hover:bg-black/[0.04] transition-colors"
            >
              Add statements
            </button>
          </div>

          {subs.length > 0 ? (
            <>
              <div className="py-6"><DateStrip payments={subs} highlight={highlight} setHighlight={setHighlight} /></div>
              <ul className="py-4 flex flex-col gap-4">
                {subs.map((p) => <PaymentRow key={p.key} p={p} highlight={highlight} setHighlight={setHighlight} />)}
              </ul>
            </>
          ) : (
            <p className="text-body-small text-black">We didn&apos;t find any subscriptions or bills in these statements.</p>
          )}
        </section>

        <section className={`${card} !gap-[15px] lg:min-h-[678px]`}>
          <h2 className="text-card-title !leading-[22px] text-black">Spending</h2>
          {a.spending.some((s) => s.monthly > 0) ? (
            <SpendingRing spending={a.spending} />
          ) : (
            <p className="text-body-small text-black">No spending found in these statements.</p>
          )}
          <SecondaryButton onClick={() => exportTransactions(transactions)} className="self-start">Export transactions to CSV</SecondaryButton>
        </section>
      </div>

      {isDemo && <ExampleBanner />}
      <StatementUpload open={uploadOpen} onClose={() => setUploadOpen(false)} />
    </div>
  )
}
