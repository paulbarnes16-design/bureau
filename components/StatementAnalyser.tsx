'use client'

import { useMemo, useRef, useState } from 'react'
import Image from 'next/image'
import { Accordion, Card, FieldTitle, PercentInput, SectionTitle } from './ui'
import { analyse, combine, type RegularPayment } from '@/lib/statement/analyse'
import { CANCEL_LINKS } from '@/lib/statement/cancel'
import { demoTransactions } from '@/lib/statement/demo'
import { CATEGORY } from '@/lib/statement/merchants'
import type { Transaction } from '@/lib/statement/types'
import type { FaqItem } from '@/lib/schemas'

const ph = () => (window as { posthog?: { capture: (e: string, p?: object) => void } }).posthog

const money = (n: number, dp = 0) =>
  `${n < 0 ? '−' : ''}£${Math.abs(n).toLocaleString('en-GB', { minimumFractionDigits: dp, maximumFractionDigits: dp })}`
const pence = (n: number) => money(n, 2)
const fmtDate = (d: string) => new Date(`${d}T12:00:00`).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' })

const FREQ_LABEL = { weekly: 'Weekly', monthly: 'Monthly', quarterly: 'Quarterly', yearly: 'Yearly', once: 'Seen once' } as const

const BANKS = ['Barclays', 'HSBC', 'First Direct', 'Lloyds', 'Halifax', 'Bank of Scotland', 'NatWest', 'RBS', 'Santander', 'Nationwide', 'TSB', 'Monzo', 'Starling', 'Revolut', 'Chase', 'Virgin Money', 'Co-op Bank', 'Metro Bank', 'Other']

interface Loaded {
  name: string
  transactions: Transaction[]
  matched: number
  checked: number
  minBalance?: number
}

/** A rounded count, so analytics never hold exact figures from someone's statement */
const bucket = (n: number) => (n < 50 ? '<50' : n < 200 ? '50-199' : n < 500 ? '200-499' : '500+')

function PaymentRow({ p, removed, onToggle }: { p: RegularPayment; removed?: boolean; onToggle?: () => void }) {
  const cancelLink = CANCEL_LINKS[p.name]
  return (
    <div className="py-3 flex items-start justify-between gap-3 border-t border-black/[0.06] first:border-t-0">
      <div className="min-w-0">
        <p className={`text-body-small-bold truncate ${removed ? 'line-through text-black/40' : 'text-black'}`}>{p.name}</p>
        <p className="text-marginal text-subdued mt-1">
          {FREQ_LABEL[p.frequency]} · {pence(p.amount)}
          {p.frequency === 'once' && ' · could be yearly or new'}
          {p.priceRise && (
            <span className="ml-1.5 inline-block px-1.5 py-0.5 rounded bg-irn/15 text-irn text-marginal-bold">
              Up from {pence(p.priceRise.from)}
            </span>
          )}
        </p>
        {cancelLink && (
          <p className="text-marginal mt-1">
            <a href={cancelLink.url} target="_blank" rel="noopener noreferrer" className="underline text-black hover:text-irn">
              How to cancel ↗
            </a>
            {cancelLink.note && <span className="text-subdued"> · {cancelLink.note}</span>}
          </p>
        )}
      </div>
      <div className="flex items-center gap-3 flex-shrink-0">
        <span className="text-body-small text-black tabular-nums">{money(p.yearlyCost)}/yr</span>
        {onToggle && (
          <button
            type="button"
            onClick={onToggle}
            aria-pressed={removed}
            className={`text-body-small-bold rounded-full px-3 py-1.5 transition-colors ${
              removed ? 'bg-irn text-white' : 'ring-1 ring-inset ring-black/[0.12] text-black hover:bg-black/5'
            }`}
          >
            {removed ? 'Removed' : 'Remove?'}
          </button>
        )}
      </div>
    </div>
  )
}

const MONO = 'font-[family-name:var(--font-fraktion)] text-[15px] lg:text-[17px]'
const PILL = 'bg-black text-background rounded-full px-4 py-2 font-[family-name:var(--font-wide)] font-bold text-[16px] hover:opacity-80 transition-opacity'

/** Badge text that runs round the circle next to the hero */
const BADGE = 'NO PERSONAL DATA STORED • NO SIGN UP • '

function Badge() {
  return (
    <div className="relative size-[150px] lg:size-[215px] flex-shrink-0" aria-hidden>
      <svg viewBox="0 0 215 215" className="absolute inset-0 size-full animate-[spin_30s_linear_infinite] motion-reduce:animate-none">
        <defs>
          <path id="badge-circle" d="M107.5,107.5 m-80,0 a80,80 0 1,1 160,0 a80,80 0 1,1 -160,0" />
        </defs>
        <text className="font-[family-name:var(--font-fraktion)] font-bold" fontSize="16.5" fill="#000">
          <textPath href="#badge-circle" textLength="500" lengthAdjust="spacing">{BADGE}</textPath>
        </text>
      </svg>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src="/statement/heart.svg" alt="" className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 w-[27%]" />
    </div>
  )
}

function SectionHeading({ children }: { children: React.ReactNode }) {
  return <h2 className="text-subtitle-sm lg:text-subtitle text-black">{children}</h2>
}

/**
 * Bank statement analyser. Statements are read entirely in the browser: nothing is uploaded,
 * and the results area is marked so analytics never record what's on screen.
 */
export default function StatementAnalyser({ faqs, howItWorks }: { faqs: FaqItem[]; howItWorks: FaqItem[] }) {
  const [files, setFiles] = useState<Loaded[]>([])
  const [isDemo, setIsDemo] = useState(false)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [dragging, setDragging] = useState(false)
  const [removed, setRemoved] = useState<Set<string>>(new Set())
  const [savingsRate, setSavingsRate] = useState(4)
  const [showTransactions, setShowTransactions] = useState(false)
  const [bank, setBank] = useState('')
  const [reported, setReported] = useState(false)
  const [openFaq, setOpenFaq] = useState<number | null>(null)
  const inputRef = useRef<HTMLInputElement>(null)
  const resultsRef = useRef<HTMLDivElement>(null)
  // Bring the results into view once they've rendered
  const scrollToResults = () => setTimeout(() => resultsRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' }), 50)

  const transactions = useMemo(() => combine(files.map((f) => f.transactions)), [files])
  const a = useMemo(() => (transactions.length ? analyse(transactions) : null), [transactions])
  const minBalance = files.length && files.every((f) => f.minBalance !== undefined) ? Math.min(...files.map((f) => f.minBalance!)) : undefined
  const checked = files.reduce((s, f) => s + f.checked, 0)
  const matched = files.reduce((s, f) => s + f.matched, 0)

  async function addFiles(list: FileList | File[]) {
    setError(null)
    setBusy(true)
    const { readStatement, StatementError } = await import('@/lib/statement/read-file')
    const loaded: Loaded[] = isDemo ? [] : [...files]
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
    setIsDemo(false)
    setFiles(loaded)
    setRemoved(new Set())
    setBusy(false)
    if (errors.length) setError(errors.join(' '))
    if (loaded.length > (isDemo ? 0 : files.length)) scrollToResults()
    if (loaded.length) {
      const txs = combine(loaded.map((f) => f.transactions))
      const chk = loaded.reduce((s, f) => s + f.checked, 0)
      const ok = loaded.reduce((s, f) => s + f.matched, 0)
      ph()?.capture('statement_analysed', {
        tool: 'statement',
        source,
        files: loaded.length,
        transactions: bucket(txs.length),
        balance_check: chk === 0 ? 'none' : ok / chk >= 0.95 ? 'pass' : 'partial',
      })
    }
  }

  function loadDemo() {
    const txs = demoTransactions()
    setFiles([{ name: 'Example statement', transactions: txs, matched: txs.length - 1, checked: txs.length - 1, minBalance: Math.min(...txs.map((t) => t.balance!)) }])
    setIsDemo(true)
    setRemoved(new Set())
    setError(null)
    scrollToResults()
    ph()?.capture('statement_analysed', { tool: 'statement', source: 'demo' })
  }

  function reset() {
    setFiles([])
    setIsDemo(false)
    setRemoved(new Set())
    setError(null)
    setShowTransactions(false)
  }

  const toggle = (p: RegularPayment) => {
    setRemoved((prev) => {
      const next = new Set(prev)
      if (next.has(p.key)) next.delete(p.key)
      else {
        next.add(p.key)
        ph()?.capture('subscription_marked_remove', { tool: 'statement', category: p.category })
      }
      return next
    })
  }

  const subs = a?.regular.filter((p) => p.kind === 'subscription') ?? []
  const bills = a?.regular.filter((p) => p.kind === 'bill') ?? []
  const others = a?.regular.filter((p) => p.kind === 'other') ?? []
  const regularYearly = a?.regular.reduce((s, p) => s + p.yearlyCost, 0) ?? 0
  const subsYearly = subs.reduce((s, p) => s + p.yearlyCost, 0)
  const removeYearly = a?.regular.filter((p) => removed.has(p.key)).reduce((s, p) => s + p.yearlyCost, 0) ?? 0
  // Money that never left the account could have been earning interest
  const idle = minBalance !== undefined && minBalance > 500 ? Math.floor(minBalance / 100) * 100 : 0
  const idleInterest = (idle * savingsRate) / 100
  const couldSave = removeYearly + idleInterest
  const rises = a?.regular.filter((p) => p.priceRise) ?? []
  const billTips = [...new Set(bills.map((b) => b.category))].filter((c) => CATEGORY[c].tip)
  const maxSpend = Math.max(1, ...(a?.spending.map((s) => s.monthly) ?? [1]))
  const balanceOk = checked === 0 ? null : matched / checked >= 0.95

  const results = a && (
    <div className="max-w-[805px] mx-auto w-full space-y-4 lg:space-y-6">
      <Card>
        <SectionTitle title={isDemo ? 'Example' : 'Results'} />
        <div className="grid grid-cols-2 gap-x-6 gap-y-5">
          {[
            ['Regular payments a year', money(regularYearly)],
            ['Subscriptions a year', money(subsYearly)],
            ['You could save a year', money(couldSave)],
            ['Spending a month', money(a.spending.reduce((s, c) => s + c.monthly, 0))],
          ].map(([label, value]) => (
            <div key={label}>
              <p className="text-marginal text-subdued">{label}</p>
              <p className="text-number text-black mt-1">{value}</p>
            </div>
          ))}
        </div>
        <p className="text-body-small text-black">
          From {fmtDate(a.from)} to {fmtDate(a.to)} we found <strong>{a.regular.length} regular payments</strong> costing{' '}
          <strong>{money(regularYearly)} a year</strong>, including <strong>{subs.length} subscriptions</strong>.
          {rises.length > 0 && <> <strong>{rises.length}</strong> went up in price.</>}
          {removed.size === 0 && subs.length > 0 && <> Tap <strong>Remove?</strong> on anything you don&apos;t use to see what you&apos;d save.</>}
          {removeYearly > 0 && <> Removing the ones you&apos;ve marked saves <strong>{money(removeYearly)} a year</strong>.</>}
        </p>
      </Card>

      {subs.length > 0 && (
        <Card>
          <SectionTitle title="Subscriptions" tag={`${money(subsYearly)}/yr`} />
          <div>{subs.map((p) => <PaymentRow key={p.key} p={p} removed={removed.has(p.key)} onToggle={() => toggle(p)} />)}</div>
        </Card>
      )}

      {bills.length > 0 && (
        <Card>
          <SectionTitle title="Bills" tag={`${money(bills.reduce((s, p) => s + p.yearlyCost, 0))}/yr`} />
          <div>{bills.map((p) => <PaymentRow key={p.key} p={p} />)}</div>
          {billTips.length > 0 && (
            <ul className="pt-4 border-t border-black/[0.06] space-y-2">
              {billTips.map((c) => (
                <li key={c} className="text-body-small text-black">
                  <strong>{CATEGORY[c].label}:</strong> {CATEGORY[c].tip}
                </li>
              ))}
            </ul>
          )}
        </Card>
      )}

      {others.length > 0 && (
        <Card>
          <SectionTitle title="Other regular payments" />
          <p className="text-body-small text-subdued">Direct debits, standing orders and repeat payments we couldn&apos;t put in a group.</p>
          <div>{others.map((p) => <PaymentRow key={p.key} p={p} removed={removed.has(p.key)} onToggle={() => toggle(p)} />)}</div>
        </Card>
      )}

      {idle > 0 && (
        <Card>
          <SectionTitle title="Money sitting idle" />
          <p className="text-body-small text-black">
            At least <strong>{money(idle)}</strong> stayed in your account the whole time. In an easy-access savings account at{' '}
            {savingsRate}% it would earn about <strong>{money(idleInterest)} a year</strong>.
          </p>
          <div className="max-w-[240px]">
            <FieldTitle label="Savings rate to compare" help="An easy-access savings rate you could get, used for money left idle" />
            <PercentInput value={savingsRate} onChange={setSavingsRate} max={20} />
          </div>
        </Card>
      )}

      <Card>
        <SectionTitle title="Where your money goes" tag="A month" />
        <div className="space-y-2.5">
          {a.spending.map((s) => (
            <div key={s.category} className="grid grid-cols-[minmax(0,9rem)_1fr_auto] items-center gap-3">
              <span className="text-data text-black truncate">{s.label}</span>
              <div className="h-2 rounded-full bg-black/[0.06] overflow-hidden">
                <div className="h-full rounded-full bg-irn" style={{ width: `${(s.monthly / maxSpend) * 100}%` }} />
              </div>
              <span className="text-data text-black tabular-nums">{money(s.monthly)}</span>
            </div>
          ))}
        </div>
        {a.fees > 0 && (
          <p className="text-body-small text-black pt-4 border-t border-black/[0.06]">
            <strong>Bank fees and interest: {pence(a.fees)}</strong> over this period. {CATEGORY.fees.tip}
          </p>
        )}
      </Card>

      <Card>
        <SectionTitle title="Check we read it right" />
        <p className="text-body-small text-black">
          We read <strong>{a.transactionCount} transactions</strong>: {pence(a.moneyIn)} in and {pence(a.moneyOut)} out.{' '}
          {balanceOk === true && <>Every running balance on the statement matches, so nothing was missed. ✓</>}
          {balanceOk === false && (
            <span className="text-irn">
              Only {matched} of {checked} running balances matched, so some rows may be wrong. Check the list below.
            </span>
          )}
          {balanceOk === null && <>This statement has no running balance, so check the totals against it.</>}
        </p>
        <button
          type="button"
          onClick={() => setShowTransactions((v) => !v)}
          className="self-start text-body-small-bold text-white bg-black rounded-full px-4 py-2 hover:opacity-80 transition-opacity"
        >
          {showTransactions ? 'Hide transactions' : 'Show transactions'}
        </button>
        {showTransactions && (
          <div className="overflow-x-auto max-h-[480px] overflow-y-auto">
            <table className="w-full border-collapse">
              <thead>
                <tr className="bg-black/[0.06] sticky top-0">
                  {['Date', 'Description', 'Amount'].map((h) => (
                    <th key={h} className={`text-data-bold text-black px-3 py-3 ${h === 'Amount' ? 'text-right' : 'text-left'}`}>{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {transactions.map((t, i) => (
                  <tr key={i} className={i % 2 === 1 ? 'bg-black/[0.03]' : ''}>
                    <td className="px-3 py-2 text-data text-black whitespace-nowrap">{fmtDate(t.date)}</td>
                    <td className="px-3 py-2 text-data text-black">{t.description}</td>
                    <td className={`px-3 py-2 text-right tabular-nums whitespace-nowrap ${t.amount > 0 ? 'text-data-bold' : 'text-data'} text-black`}>
                      {t.amount > 0 ? '+' : ''}{pence(t.amount)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
        {!isDemo && (
          <div className="pt-4 border-t border-black/[0.06]">
            <p className="text-body-small text-subdued mb-2">Didn&apos;t work for your bank? Tell us which one. Only the bank&apos;s name is sent.</p>
            {reported ? (
              <p className="text-body-small text-black">Thanks, we&apos;ll look at {bank} statements.</p>
            ) : (
              <div className="flex gap-2">
                <select
                  value={bank}
                  onChange={(e) => setBank(e.target.value)}
                  className="flex-1 bg-white ring-1 ring-inset ring-black/[0.12] rounded-xl h-10 px-3 text-body-small text-black outline-none"
                >
                  <option value="">Choose your bank</option>
                  {BANKS.map((b) => <option key={b}>{b}</option>)}
                </select>
                <button
                  type="button"
                  disabled={!bank}
                  onClick={() => { ph()?.capture('statement_bank_problem', { tool: 'statement', bank }); setReported(true) }}
                  className="text-body-small-bold text-white bg-black rounded-full px-4 disabled:opacity-30"
                >
                  Send
                </button>
              </div>
            )}
          </div>
        )}
      </Card>
    </div>
  )

  return (
    // ph-no-capture: analytics never record clicks or text in here
    <div className="ph-no-capture">
      {/* Hero */}
      <div className="flex items-start justify-between gap-6 pt-4 lg:pt-6">
        <div className="flex flex-col gap-4 max-w-[760px]">
          <p className="font-[family-name:var(--font-wide)] font-bold text-black text-[32px] leading-[1.1] lg:text-[56px] lg:leading-[1.12]">
            $%&amp;# worthless subscriptions
          </p>
          <p className="font-[family-name:var(--font-ui)] text-[15px] leading-[1.4] text-black max-w-[560px]">
            See where your money goes, what you pay every month and what you could cut.
          </p>
        </div>
        <div className="hidden sm:block">
          <Badge />
        </div>
      </div>

      {/* Upload */}
      <div
        onDragOver={(e) => { e.preventDefault(); setDragging(true) }}
        onDragLeave={() => setDragging(false)}
        onDrop={(e) => { e.preventDefault(); setDragging(false); if (e.dataTransfer.files.length) addFiles(e.dataTransfer.files) }}
        className={`relative mx-auto mt-10 lg:mt-12 max-w-[805px] h-[320px] lg:h-[360px] rounded-2xl p-3 transition-transform ${dragging ? 'scale-[1.01]' : ''}`}
      >
        <div
          className={`absolute inset-0 rounded-2xl border-[3px] border-dashed border-[#144dc9] transition-opacity ${dragging ? 'opacity-50' : 'opacity-[0.12]'}`}
          aria-hidden
        />
        <div className="relative h-full rounded overflow-hidden">
          <Image src="/statement/upload-gradient.png" alt="" fill sizes="805px" className="object-cover opacity-30 pointer-events-none" priority />
          <div className="relative h-full flex flex-col items-center text-center px-4 py-8 lg:pt-[34px] lg:pb-5" aria-live="polite">
            <h2 className="text-subtitle-sm lg:text-subtitle text-black">
              {busy ? 'Reading your statements' : files.length ? (isDemo ? 'Example statement' : 'Statements read') : 'Upload statements'}
            </h2>
            <div className="flex-1 flex flex-col items-center justify-center w-full min-h-0">
              {busy ? (
                <>
                  <span className="size-8 rounded-full border-[3px] border-black/15 border-t-black animate-spin" aria-hidden />
                  <p className={`${MONO} text-black mt-4`}>This stays on your device</p>
                </>
              ) : files.length > 0 ? (
                <ul className="w-full max-w-[460px] space-y-2 overflow-y-auto">
                  {files.map((f) => (
                    <li key={f.name} className="flex items-center gap-3 bg-elevated/80 rounded-lg px-3 py-2 text-left">
                      <span className="flex-shrink-0 size-5 rounded-full bg-black text-background grid place-items-center text-[11px]" aria-hidden>✓</span>
                      <span className="flex-1 min-w-0 text-body-small-bold text-black truncate">{f.name}</span>
                      <span className="flex-shrink-0 text-marginal text-subdued">{f.transactions.length} transactions</span>
                    </li>
                  ))}
                </ul>
              ) : error ? (
                <p className="text-body-small text-irn max-w-[460px]">{error}</p>
              ) : null}
            </div>
            {!busy && files.length > 0 ? (
              <>
                {a && (
                  <p className={`${MONO} text-black`}>
                    Found {a.regular.length} regular payments · {money(a.regular.reduce((t, p) => t + p.yearlyCost, 0))} a year
                  </p>
                )}
                {error && <p className="text-body-small text-irn mt-1">{error}</p>}
                <div className="mt-5 lg:mt-6 flex items-center gap-4">
                  <button type="button" onClick={scrollToResults} className={PILL}>See results ↓</button>
                  <button type="button" onClick={() => inputRef.current?.click()} className="text-body-small text-black underline hover:text-irn">
                    {isDemo ? 'Use my own' : 'Add more'}
                  </button>
                  <button type="button" onClick={reset} className="text-body-small text-black underline hover:text-irn">Start again</button>
                </div>
              </>
            ) : !busy ? (
              <>
                <p className={`${MONO} font-bold text-black`}>{error ? 'Try another file' : 'Drop files here'}</p>
                <p className={`${MONO} text-black mt-1`}>PDF or CSV. 2-3 works best :)</p>
                <button type="button" onClick={() => inputRef.current?.click()} className={`mt-5 lg:mt-6 ${PILL}`}>Upload</button>
              </>
            ) : null}
            <input
              ref={inputRef}
              type="file"
              accept=".pdf,.csv,.txt,application/pdf,text/csv"
              multiple
              className="hidden"
              onChange={(e) => { if (e.target.files?.length) addFiles(e.target.files); e.target.value = '' }}
            />
          </div>
        </div>
      </div>

      {!files.length && !busy && (
        <div className="mt-4 text-center">
          <button type="button" onClick={loadDemo} className="text-body-small text-black underline hover:text-irn">Or try an example</button>
        </div>
      )}

      {/* Promises strip, full width */}
      <div className="-mx-4 lg:-mx-10 mt-10 lg:mt-14 bg-black/[0.02] px-4 lg:px-[172px] py-5 lg:py-[27px] flex items-center justify-between gap-3">
        {['Free', 'Account details private', 'No files kept'].map((t, i) => (
          <span key={t} className="contents">
            {i > 0 && <span className="font-[family-name:var(--font-wide)] font-bold text-[24px] lg:text-[32px] leading-none text-black translate-y-1" aria-hidden>*</span>}
            <span className="font-[family-name:var(--font-wide)] font-bold text-[11px] lg:text-[15px] text-black text-center">{t}</span>
          </span>
        ))}
      </div>

      {results && <div ref={resultsRef} className="mt-10 lg:mt-14 scroll-mt-6">{results}</div>}

      {/* How it works */}
      <section className="mt-12 lg:mt-16">
        <SectionHeading>How it works</SectionHeading>
        <ol className="mt-6 lg:mt-8 space-y-12 lg:space-y-24">
          {howItWorks.slice(0, 3).map((step, i) => (
            <li key={step.question} className={`max-w-[560px] ${i === 1 ? 'lg:ml-[calc(50%-54px)]' : ''}`}>
              <p className="font-[family-name:var(--font-fraktion)] text-[56px] lg:text-[75px] leading-none text-black">{String(i + 1).padStart(2, '0')}</p>
              <p className="text-card-title text-black mt-4">{step.question}</p>
              <p className="text-body-small text-black mt-2">{step.answer}</p>
            </li>
          ))}
        </ol>
      </section>

      {/* Why */}
      <section className="mt-16 lg:mt-24">
        <SectionHeading>Why have we built this?</SectionHeading>
      </section>

      {/* FAQs */}
      <section className="mt-16 lg:mt-24">
        <SectionHeading>FAQs</SectionHeading>
        <div className="mt-4 lg:mt-6">
          {faqs.map((faq, i) => (
            <Accordion
              key={i}
              id={`statement-faq-${i}`}
              question={faq.question}
              answer={faq.answer}
              open={openFaq === i}
              onToggle={() => setOpenFaq(openFaq === i ? null : i)}
            />
          ))}
        </div>
      </section>
    </div>
  )
}
