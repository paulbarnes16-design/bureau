'use client'

import { useMemo, useState } from 'react'
import Link from 'next/link'
import { Card, FieldTitle, PercentInput, PrimaryButton, SectionTitle } from './ui'
import { analyse, combine, type RegularPayment } from '@/lib/statement/analyse'
import { CANCEL_LINKS } from '@/lib/statement/cancel'
import { CATEGORY } from '@/lib/statement/merchants'
import { clearStatements, useStatements } from '@/lib/statement/store'

const ph = () => (window as { posthog?: { capture: (e: string, p?: object) => void } }).posthog

const money = (n: number, dp = 0) =>
  `${n < 0 ? '−' : ''}£${Math.abs(n).toLocaleString('en-GB', { minimumFractionDigits: dp, maximumFractionDigits: dp })}`
const pence = (n: number) => money(n, 2)
const fmtDate = (d: string) => new Date(`${d}T12:00:00`).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' })

const FREQ_LABEL = { weekly: 'Weekly', monthly: 'Monthly', quarterly: 'Quarterly', yearly: 'Yearly', once: 'Seen once' } as const

const BANKS = ['Barclays', 'HSBC', 'First Direct', 'Lloyds', 'Halifax', 'Bank of Scotland', 'NatWest', 'RBS', 'Santander', 'Nationwide', 'TSB', 'Monzo', 'Starling', 'Revolut', 'Chase', 'Virgin Money', 'Co-op Bank', 'Metro Bank', 'Other']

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


/**
 * Results for the statements read on the upload page. They're only held in memory,
 * so a refresh or a new tab has nothing to show and sends people back to upload.
 */
export default function StatementResults() {
  const { files, isDemo } = useStatements()
  const [removed, setRemoved] = useState<Set<string>>(new Set())
  const [savingsRate, setSavingsRate] = useState(4)
  const [showTransactions, setShowTransactions] = useState(false)
  const [bank, setBank] = useState('')
  const [reported, setReported] = useState(false)

  const transactions = useMemo(() => combine(files.map((f) => f.transactions)), [files])
  const a = useMemo(() => (transactions.length ? analyse(transactions) : null), [transactions])
  const minBalance = files.length && files.every((f) => f.minBalance !== undefined) ? Math.min(...files.map((f) => f.minBalance!)) : undefined
  const checked = files.reduce((s, f) => s + f.checked, 0)
  const matched = files.reduce((s, f) => s + f.matched, 0)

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

  if (!a) {
    return (
      <div className="max-w-[805px] mx-auto w-full">
        <Card>
          <SectionTitle title="No statements loaded" />
          <p className="text-body-small text-black">Statements are only kept while the page is open, so they&apos;re gone after a refresh. Add them again to see your results.</p>
          <Link href="/statement-analyser"><PrimaryButton>Upload statements</PrimaryButton></Link>
        </Card>
      </div>
    )
  }

  return (
    // ph-no-capture: analytics never record clicks or text in here
    <div className="ph-no-capture max-w-[805px] mx-auto w-full space-y-4 lg:space-y-6">
      <div className="flex items-center justify-between gap-4">
        <p className="text-body-small text-black">{isDemo ? 'Example statement' : `${files.length} ${files.length === 1 ? 'statement' : 'statements'} read`}</p>
        <div className="flex gap-4">
          <Link href="/statement-analyser" className="text-body-small text-black underline hover:text-irn">{isDemo ? 'Use my own' : 'Add more'}</Link>
          <Link href="/statement-analyser" onClick={clearStatements} className="text-body-small text-black underline hover:text-irn">Start again</Link>
        </div>
      </div>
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
}
