'use client'

import { useMemo, useState } from 'react'
import Link from 'next/link'
import { Card, PrimaryButton, SectionTitle } from './ui'
import StatementUpload from './StatementUpload'
import { analyse, combine, type CategoryTotal, type RegularPayment } from '@/lib/statement/analyse'
import { actionFor } from '@/lib/statement/cancel'
import type { Category } from '@/lib/statement/merchants'
import { useStatements } from '@/lib/statement/store'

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
  return (
    <span className={`${box} rounded-full bg-black/[0.06] flex items-center justify-center flex-shrink-0 font-[family-name:var(--font-ui)] font-bold text-black ${size === 32 ? 'text-[13px]' : 'text-[8px]'}`} aria-hidden>
      {name.charAt(0).toUpperCase()}
    </span>
  )
}

/** Figma date strip labels sit evenly across the line, so each third covers its own span of days */
const STOPS = [1, 14, 21, 28]
function dayPosition(day: number) {
  const d = Math.min(Math.max(day, 1), 28)
  const seg = d <= 14 ? 0 : d <= 21 ? 1 : 2
  return ((seg + (d - STOPS[seg]) / (STOPS[seg + 1] - STOPS[seg])) / 3) * 100
}

function DateStrip({ payments }: { payments: RegularPayment[] }) {
  return (
    <div aria-hidden>
      <div className="relative h-4 mx-2">
        {payments.map((p) => {
          const last = p.payments[p.payments.length - 1]
          const day = Number(last.date.slice(8, 10))
          return (
            <span key={p.key} className="absolute top-0 -translate-x-1/2" style={{ left: `${dayPosition(day)}%` }}>
              <Logo name={p.name} size={16} />
            </span>
          )
        })}
      </div>
      <div className="mt-1 h-px bg-black/[0.16] rounded-full" />
      <div className="relative h-4 mt-1 mx-2">
        {STOPS.map((d) => (
          <span key={d} className="absolute -translate-x-1/2 text-marginal text-black" style={{ left: `${dayPosition(d)}%` }}>{d}</span>
        ))}
      </div>
    </div>
  )
}

function PaymentRow({ p }: { p: RegularPayment }) {
  const action = actionFor(p.name, p.category, p.payments[0]?.description)
  return (
    <li className="flex items-center gap-3 py-[3px]">
      <Logo name={p.name} size={32} />
      <div className="min-w-0 flex-1">
        <p className="text-body-small-bold text-black truncate">{p.name}</p>
        <p className="text-body-small text-black">{FREQ_LABEL[p.frequency]}</p>
      </div>
      <div className="text-right flex-shrink-0">
        <p className="text-body-small-bold text-black tabular-nums">{pence(p.amount)}</p>
        <p className="text-marginal text-black">{money(p.yearlyCost)} per year</p>
      </div>
      <div className="w-px h-[25px] bg-black/[0.16] mx-2 sm:mx-3 flex-shrink-0" />
      <div className="w-[42px] flex-shrink-0">
        <a
          href={action.url}
          target="_blank"
          rel="noopener noreferrer"
          title={action.note}
          aria-label={`${action.label} ${p.name}`}
          className="text-marginal text-black hover:text-irn hover:underline"
        >
          {action.label}
        </a>
      </div>
    </li>
  )
}

/** Bills left out of the Subscriptions list */
const NOT_SWITCHABLE: Category[] = ['councilTax', 'water', 'housing']

const RING_COLOURS = ['#F13B68', '#32344D', '#FFA100', '#6ECA27', '#43D3FF']

/** Figma Spending ring: the four biggest categories plus everything else, with round-capped gaps */
function SpendingRing({ spending }: { spending: CategoryTotal[] }) {
  const sorted = [...spending].filter((s) => s.monthly > 0).sort((a, b) => b.monthly - a.monthly)
  const parts = sorted.length > 5
    ? [...sorted.slice(0, 4).map((s) => ({ label: s.label, value: s.monthly })), { label: 'Everything else', value: sorted.slice(4).reduce((t, s) => t + s.monthly, 0) }]
    : sorted.map((s) => ({ label: s.label, value: s.monthly }))
  const monthly = parts.reduce((t, p) => t + p.value, 0)

  const C = 280
  const R = 205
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
  const shift = { start: 'translate(0, -50%)', end: 'translate(-100%, -50%)', middle: 'translate(-50%, -50%)' }

  return (
    <div className="flex-1 flex flex-col items-center justify-center gap-4">
      {/* Labels keep 100px either side on bigger screens, so the ring shrinks rather than labels leaving the card. Text stays 13px. */}
      <div className="w-full sm:px-[100px] flex justify-center">
        <div className="relative w-full max-w-[560px]">
          <svg viewBox="0 0 560 560" className="block w-full" role="img" aria-label={`Spending of ${money(monthly)} a month: ${parts.map((p) => `${p.label} ${money(p.value)}`).join(', ')}`}>
            {parts.length === 1 ? (
              <circle cx={C} cy={C} r={R} fill="none" stroke={RING_COLOURS[0]} strokeWidth={STROKE} />
            ) : (
              arcs.map((a) => <path key={a.label} d={a.d} fill="none" stroke={a.colour} strokeWidth={STROKE} strokeLinecap="round" />)
            )}
          </svg>
          {arcs.map((a) => (
            <span
              key={a.label}
              aria-hidden
              className={`hidden sm:block absolute w-max max-w-[100px] text-body-small-bold text-black ${a.anchor === 'end' ? 'text-right' : a.anchor === 'middle' ? 'text-center' : 'text-left'}`}
              style={{ left: pct(a.lx), top: pct(a.ly), transform: shift[a.anchor] }}
            >
              {a.label}
            </span>
          ))}
          <div className="absolute inset-0 flex flex-col items-center justify-center text-center text-body-small text-black" aria-hidden>
            <strong>{money(monthly)} per month.</strong>
            <span>{money(monthly * 12)} per year</span>
          </div>
        </div>
      </div>
      {/* Phones: labels outside the ring would run off the screen, so they're listed underneath */}
      <ul className="sm:hidden w-full flex flex-col gap-2" aria-hidden>
        {arcs.map((a, i) => (
          <li key={a.label} className="flex items-center gap-2 text-body-small text-black">
            <span className="size-2.5 rounded-full flex-shrink-0" style={{ background: a.colour }} />
            <span className="flex-1">{a.label}</span>
            <span className="tabular-nums">{money(parts[i].value)}</span>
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
  const card = 'bg-elevated rounded-2xl shadow-card flex flex-col gap-4 p-4 lg:p-[25px]'

  return (
    // ph-no-capture: analytics never record clicks or text in here
    <div className={`ph-no-capture ${isDemo ? 'pb-16' : ''}`}>
      {/* The page's h1 is kept for screen readers by SiteShell; the example hides the title but keeps its space */}
      <p className={`text-subtitle-sm lg:text-subtitle text-black ${isDemo ? 'invisible' : ''}`} aria-hidden>Results</p>

      <div className="mt-6 lg:mt-[41px] grid lg:grid-cols-2 gap-4 lg:gap-10 items-start">
        <section className={card}>
          <div className="flex items-start justify-between gap-4">
            <div>
              <h2 className="text-card-title text-black">Subscriptions</h2>
              <p className="text-body-small text-black mt-3">
                <strong>{money(monthly)} per month</strong>{' '}{money(yearly)} per year
              </p>
            </div>
            <button
              type="button"
              onClick={() => setUploadOpen(true)}
              className="h-10 px-4 rounded-full bg-white ring-1 ring-inset ring-black/[0.12] text-body-small-bold text-black whitespace-nowrap hover:bg-black/[0.04] transition-colors"
            >
              Add statements
            </button>
          </div>

          {subs.length > 0 ? (
            <>
              <div className="mt-4 lg:mt-8"><DateStrip payments={subs} /></div>
              <ul className="mt-6 lg:mt-12 flex flex-col gap-4">
                {subs.map((p) => <PaymentRow key={p.key} p={p} />)}
              </ul>
            </>
          ) : (
            <p className="text-body-small text-black">We didn&apos;t find any subscriptions or bills in these statements.</p>
          )}
        </section>

        <section className={`${card} lg:min-h-[678px]`}>
          <h2 className="text-card-title text-black">Spending</h2>
          {a.spending.some((s) => s.monthly > 0) ? (
            <SpendingRing spending={a.spending} />
          ) : (
            <p className="text-body-small text-black">No spending found in these statements.</p>
          )}
        </section>
      </div>

      {isDemo && <ExampleBanner />}
      <StatementUpload open={uploadOpen} onClose={() => setUploadOpen(false)} />
    </div>
  )
}
