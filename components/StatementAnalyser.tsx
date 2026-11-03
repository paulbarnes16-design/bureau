'use client'

import { useMemo, useRef, useState } from 'react'
import Card from './Card'
import FAQ from './FAQ'
import Stat from './Stat'
import { HowItWorks } from './PageExtras'
import { FieldLabel, PercentInput } from './InputPanel'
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
    <div className="py-3 flex items-start justify-between gap-3 border-t border-black/[0.08] first:border-t-0">
      <div className="min-w-0">
        <p className={`font-sans text-[15px] text-black truncate ${removed ? 'line-through text-black/40' : ''}`}>{p.name}</p>
        <p className="text-[12px] font-sans text-subdued">
          {FREQ_LABEL[p.frequency]} · {pence(p.amount)}
          {p.frequency === 'once' && ' · could be yearly or new'}
          {p.priceRise && (
            <span className="ml-1.5 inline-block px-1.5 py-0.5 rounded bg-irn/15 text-irn font-bold">
              Up from {pence(p.priceRise.from)}
            </span>
          )}
        </p>
        {cancelLink && (
          <p className="text-[12px] font-sans mt-0.5">
            <a href={cancelLink.url} target="_blank" rel="noopener noreferrer" className="underline text-black hover:text-irn">
              How to cancel ↗
            </a>
            {cancelLink.note && <span className="text-subdued"> · {cancelLink.note}</span>}
          </p>
        )}
      </div>
      <div className="flex items-center gap-3 flex-shrink-0">
        <span className="font-sans text-[15px] text-black tabular-nums">{money(p.yearlyCost)}/yr</span>
        {onToggle && (
          <button
            type="button"
            onClick={onToggle}
            aria-pressed={removed}
            className={`text-[12px] font-sans font-bold rounded-full px-3 py-1.5 transition-colors ${
              removed ? 'bg-irn text-white' : 'ring-1 ring-inset ring-black/[0.15] text-black hover:bg-black/5'
            }`}
          >
            {removed ? 'Removed' : 'Remove?'}
          </button>
        )}
      </div>
    </div>
  )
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
  const inputRef = useRef<HTMLInputElement>(null)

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

  const upload = (
    <div className="space-y-4">
      <div
        onDragOver={(e) => { e.preventDefault(); setDragging(true) }}
        onDragLeave={() => setDragging(false)}
        onDrop={(e) => { e.preventDefault(); setDragging(false); if (e.dataTransfer.files.length) addFiles(e.dataTransfer.files) }}
        onClick={() => inputRef.current?.click()}
        role="button"
        tabIndex={0}
        onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') inputRef.current?.click() }}
        className={`rounded-xl border-2 border-dashed px-4 py-8 text-center cursor-pointer transition-colors ${
          dragging ? 'border-irn bg-irn/5' : 'border-black/[0.15] hover:border-black/30'
        }`}
      >
        <p className="font-sans font-bold text-[15px] text-black">{busy ? 'Reading…' : 'Drop bank statements here'}</p>
        <p className="text-[13px] font-sans text-subdued mt-1">PDF or CSV, from any UK bank. 2–3 months works best.</p>
        <input
          ref={inputRef}
          type="file"
          accept=".pdf,.csv,.txt,application/pdf,text/csv"
          multiple
          className="hidden"
          onChange={(e) => { if (e.target.files?.length) addFiles(e.target.files); e.target.value = '' }}
        />
      </div>
      <p className="text-[12px] font-sans text-subdued leading-relaxed">
        <strong className="text-black">Your statement never leaves your device.</strong> It&apos;s read by your browser, nothing is
        uploaded or stored, and it&apos;s gone when you close the page.
      </p>
      {files.length > 0 && (
        <ul className="space-y-1">
          {files.map((f) => (
            <li key={f.name} className="text-[13px] font-sans text-black flex justify-between gap-2">
              <span className="truncate">{f.name}</span>
              <span className="text-subdued flex-shrink-0">{f.transactions.length} rows</span>
            </li>
          ))}
        </ul>
      )}
      {error && <p className="text-[13px] font-sans text-irn">{error}</p>}
      <div className="flex gap-2">
        {!files.length || isDemo ? (
          <button type="button" onClick={loadDemo} className="text-[13px] font-sans font-bold text-black ring-1 ring-inset ring-black/[0.15] rounded-full px-4 py-2 hover:bg-black/5">
            Try an example
          </button>
        ) : null}
        {files.length > 0 && (
          <button type="button" onClick={reset} className="text-[13px] font-sans font-bold text-black ring-1 ring-inset ring-black/[0.15] rounded-full px-4 py-2 hover:bg-black/5">
            Start again
          </button>
        )}
      </div>
      {a && idle > 0 && (
        <div>
          <FieldLabel label="Savings rate to compare" />
          <PercentInput value={savingsRate} onChange={setSavingsRate} max={20} />
          <p className="text-[11px] font-sans text-subdued mt-1.5">An easy-access savings rate you could get, used for money left idle</p>
        </div>
      )}
    </div>
  )

  return (
    // ph-no-capture: analytics never record clicks or text in here
    <div className="ph-no-capture space-y-3 lg:space-y-0 lg:grid lg:grid-cols-12 lg:gap-10 lg:items-start">
      <div className="lg:col-span-4">
        <Card className="p-5">
          <h2 className="font-sans font-bold text-[20px] text-black mb-5">Your statements</h2>
          {upload}
        </Card>
      </div>

      <div className="space-y-3 lg:space-y-10 lg:col-span-8">
        {!a ? (
          <Card className="p-5">
            <h2 className="font-sans font-bold text-[20px] text-black mb-4">What it finds</h2>
            <ul className="space-y-3 font-sans text-[15px] text-black">
              <li><strong>Every subscription</strong>, including ones you&apos;d forgotten, with what each costs a year.</li>
              <li><strong>Bills that went up</strong>: broadband, mobile, energy and insurance price rises.</li>
              <li><strong>Money sitting idle</strong> in your current account that could be earning interest.</li>
              <li><strong>Where your money goes</strong>, month by month, and any bank fees you&apos;re paying.</li>
            </ul>
            <p className="text-[15px] font-sans text-subdued mt-4">Works with PDF or CSV statements from any UK bank. Free, no sign-up.</p>
          </Card>
        ) : (
          <>
            <Card className="p-5">
              <h2 className="font-sans font-bold text-[20px] text-black mb-4">{isDemo ? 'Example' : 'Results'}</h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-8 gap-y-5 mb-5">
                <Stat label="Regular payments a year" value={money(regularYearly)} />
                <Stat label="Subscriptions a year" value={money(subsYearly)} />
                <Stat label="You could save a year" value={money(couldSave)} />
                <Stat label="Spending a month" value={money(a.spending.reduce((s, c) => s + c.monthly, 0))} />
              </div>
              <p className="text-[18px] font-sans text-black leading-relaxed">
                From {fmtDate(a.from)} to {fmtDate(a.to)} we found <strong>{a.regular.length} regular payments</strong> costing{' '}
                <strong>{money(regularYearly)} a year</strong>, including <strong>{subs.length} subscriptions</strong>.
                {rises.length > 0 && <> <strong>{rises.length}</strong> went up in price.</>}
                {removed.size === 0 && subs.length > 0 && <> Tap <strong>Remove?</strong> on anything you don&apos;t use to see what you&apos;d save.</>}
                {removeYearly > 0 && <> Removing the ones you&apos;ve marked saves <strong>{money(removeYearly)} a year</strong>.</>}
              </p>
            </Card>

            {subs.length > 0 && (
              <Card className="p-5">
                <h2 className="font-sans font-bold text-[20px] text-black mb-1">Subscriptions</h2>
                <p className="text-[13px] font-sans text-subdued mb-3">{money(subsYearly)} a year. Mark the ones you don&apos;t use.</p>
                {subs.map((p) => <PaymentRow key={p.key} p={p} removed={removed.has(p.key)} onToggle={() => toggle(p)} />)}
              </Card>
            )}

            {bills.length > 0 && (
              <Card className="p-5">
                <h2 className="font-sans font-bold text-[20px] text-black mb-1">Bills</h2>
                <p className="text-[13px] font-sans text-subdued mb-3">
                  {money(bills.reduce((s, p) => s + p.yearlyCost, 0))} a year. Bills that go up are often cheaper elsewhere.
                </p>
                {bills.map((p) => <PaymentRow key={p.key} p={p} />)}
                {billTips.length > 0 && (
                  <ul className="mt-4 pt-4 border-t border-black/[0.08] space-y-2">
                    {billTips.map((c) => (
                      <li key={c} className="text-[14px] font-sans text-black">
                        <strong>{CATEGORY[c].label}:</strong> {CATEGORY[c].tip}
                      </li>
                    ))}
                  </ul>
                )}
              </Card>
            )}

            {others.length > 0 && (
              <Card className="p-5">
                <h2 className="font-sans font-bold text-[20px] text-black mb-1">Other regular payments</h2>
                <p className="text-[13px] font-sans text-subdued mb-3">Direct debits, standing orders and repeat payments we couldn&apos;t put in a group.</p>
                {others.map((p) => <PaymentRow key={p.key} p={p} removed={removed.has(p.key)} onToggle={() => toggle(p)} />)}
              </Card>
            )}

            {idle > 0 && (
              <Card className="p-5">
                <h2 className="font-sans font-bold text-[20px] text-black mb-3">Money sitting idle</h2>
                <p className="text-[15px] font-sans text-black leading-relaxed">
                  At least <strong>{money(idle)}</strong> stayed in your account the whole time. In an easy-access savings account at{' '}
                  {savingsRate}% it would earn about <strong>{money(idleInterest)} a year</strong>. You can change the rate under your
                  statements.
                </p>
              </Card>
            )}

            <Card className="p-5">
              <h2 className="font-sans font-bold text-[20px] text-black mb-3">Where your money goes</h2>
              <p className="text-[13px] font-sans text-subdued mb-4">Average a month</p>
              <div className="space-y-2.5">
                {a.spending.map((s) => (
                  <div key={s.category} className="grid grid-cols-[minmax(0,9rem)_1fr_auto] items-center gap-3">
                    <span className="text-[13px] font-sans text-black truncate">{s.label}</span>
                    <div className="h-2.5 rounded-full bg-black/[0.06] overflow-hidden">
                      <div className="h-full rounded-full bg-irn" style={{ width: `${(s.monthly / maxSpend) * 100}%` }} />
                    </div>
                    <span className="text-[13px] font-sans text-black tabular-nums">{money(s.monthly)}</span>
                  </div>
                ))}
              </div>
              {a.fees > 0 && (
                <p className="text-[14px] font-sans text-black mt-4 pt-4 border-t border-black/[0.08]">
                  <strong>Bank fees and interest: {pence(a.fees)}</strong> over this period. {CATEGORY.fees.tip}
                </p>
              )}
            </Card>

            <Card className="p-5">
              <h2 className="font-sans font-bold text-[20px] text-black mb-3">Check we read it right</h2>
              <p className="text-[15px] font-sans text-black leading-relaxed">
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
                className="mt-3 text-[13px] font-sans font-bold text-white bg-black rounded-full px-4 py-1.5 hover:opacity-70 transition-opacity"
              >
                {showTransactions ? 'Hide transactions' : 'Show transactions'}
              </button>
              {showTransactions && (
                <div className="overflow-x-auto -mx-1 mt-4 max-h-[480px] overflow-y-auto">
                  <table className="w-full text-sm font-sans border-collapse">
                    <thead>
                      <tr className="bg-black/[0.06] sticky top-0">
                        {['Date', 'Description', 'Amount'].map((h) => (
                          <th key={h} className={`text-xs font-bold text-black px-3 py-3 ${h === 'Amount' ? 'text-right' : 'text-left'}`}>{h}</th>
                        ))}
                      </tr>
                    </thead>
                    <tbody>
                      {transactions.map((t, i) => (
                        <tr key={i} className={i % 2 === 1 ? 'bg-black/[0.06]' : ''}>
                          <td className="px-3 py-2 text-black whitespace-nowrap">{fmtDate(t.date)}</td>
                          <td className="px-3 py-2 text-black">{t.description}</td>
                          <td className={`px-3 py-2 text-right tabular-nums whitespace-nowrap ${t.amount > 0 ? 'text-black font-bold' : 'text-black'}`}>
                            {t.amount > 0 ? '+' : ''}{pence(t.amount)}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
              {!isDemo && (
                <div className="mt-5 pt-4 border-t border-black/[0.08]">
                  <p className="text-[13px] font-sans text-subdued mb-2">Didn&apos;t work for your bank? Tell us which one. Only the bank&apos;s name is sent.</p>
                  {reported ? (
                    <p className="text-[13px] font-sans text-black">Thanks, we&apos;ll look at {bank} statements.</p>
                  ) : (
                    <div className="flex gap-2">
                      <select
                        value={bank}
                        onChange={(e) => setBank(e.target.value)}
                        className="flex-1 bg-white ring-1 ring-inset ring-black/[0.12] rounded-xl h-10 px-3 text-sm font-sans text-black outline-none"
                      >
                        <option value="">Choose your bank</option>
                        {BANKS.map((b) => <option key={b}>{b}</option>)}
                      </select>
                      <button
                        type="button"
                        disabled={!bank}
                        onClick={() => { ph()?.capture('statement_bank_problem', { tool: 'statement', bank }); setReported(true) }}
                        className="text-[13px] font-sans font-bold text-white bg-black rounded-full px-4 disabled:opacity-30"
                      >
                        Send
                      </button>
                    </div>
                  )}
                </div>
              )}
            </Card>
          </>
        )}

        <Card className="p-5">
          <h2 className="font-sans font-bold text-[20px] text-black mb-3">FAQs</h2>
          <FAQ faqs={faqs} />
        </Card>
        <HowItWorks items={howItWorks} />
      </div>
    </div>
  )
}
