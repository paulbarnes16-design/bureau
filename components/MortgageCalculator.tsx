'use client'

import { useMemo } from 'react'
import dynamic from 'next/dynamic'
import ToolScaffold from './ToolScaffold'
import type { RelatedLink } from './ui'
import { useToolState } from './useToolState'
import { CurrencyInput, FieldHint, DataTable, DurationInput, FieldTitle, PercentInput, SecondaryButton, TabBar, ValueRow } from './ui'
import { calculateMortgage, mortgageCodec, type MortgageInputs, type MortgageType, type MortgageYear } from '@/lib/mortgage'
import type { FaqItem } from '@/lib/schemas'

const MortgageChart = dynamic(() => import('./MortgageChart'), { ssr: false })

const ph = () => (window as { posthog?: { capture: (e: string, p?: object) => void } }).posthog

const money = (n: number, dp = 0) =>
  `£${n.toLocaleString('en-GB', { minimumFractionDigits: dp, maximumFractionDigits: dp })}`

const shortDuration = (months: number) => {
  const y = Math.floor(months / 12)
  const m = months % 12
  if (y === 0) return `${m} mo`
  return m === 0 ? `${y} yrs` : `${y} yrs ${m} mo`
}

const longDuration = (months: number) => {
  const y = Math.floor(months / 12)
  const m = months % 12
  const ys = y === 1 ? '1 year' : `${y} years`
  const ms = m === 1 ? '1 month' : `${m} months`
  if (y === 0) return ms
  return m === 0 ? ys : `${ys} ${ms}`
}

function exportToCsv(rows: MortgageYear[], tool: string) {
  const header = ['Year', 'Paid', 'Interest', 'Loan repaid', 'Balance']
  const lines = rows.map((r) => [r.year, r.paid, r.interest, r.principal, r.balance].join(','))
  const blob = new Blob([[header.join(','), ...lines].join('\n')], { type: 'text/csv' })
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = `bureau-${tool}.csv`
  a.click()
  setTimeout(() => URL.revokeObjectURL(url), 100)
  ph()?.capture('csv_exported', { tool })
}

const TYPE_OPTIONS: { value: MortgageType; label: string }[] = [
  { value: 'repayment', label: 'Repayment' },
  { value: 'interest-only', label: 'Interest only' },
]

function YearTable({ rows, tool }: { rows: MortgageYear[]; tool: string }) {
  return (
    <DataTable
      columns={['Year', 'Interest', 'Loan repaid', 'Balance']}
      rows={rows.map((r) => [r.year, r.interest.toLocaleString('en-GB'), r.principal.toLocaleString('en-GB'), r.balance.toLocaleString('en-GB')])}
      footer={<SecondaryButton onClick={() => exportToCsv(rows, tool)}>Export to CSV</SecondaryButton>}
    />
  )
}

/**
 * Repayment calculator for mortgages and for loans / car finance.
 * `variant` switches the wording and fields; the maths is shared.
 */
export default function MortgageCalculator({
  defaults,
  faqs,
  variant = 'mortgage',
  heading,
  howItWorks,
  related,
}: {
  defaults: MortgageInputs
  faqs: FaqItem[]
  variant?: 'mortgage' | 'loan'
  /** Question pages: the question, shown as the page heading until the user changes a value */
  heading?: string
  howItWorks?: FaqItem[]
  related?: RelatedLink[]
}) {
  const tool = variant
  const { inputs, patch, hasInput, engage } = useToolState(defaults, mortgageCodec, tool)
  const isLoan = variant === 'loan'

  const result = useMemo(() => calculateMortgage(inputs), [inputs])
  const withoutOverpayment = useMemo(
    () => (inputs.overpayment > 0 ? calculateMortgage({ ...inputs, overpayment: 0 }) : result),
    [inputs, result],
  )
  const interestSaved = withoutOverpayment.totalInterest - result.totalInterest
  const interestOnly = inputs.type === 'interest-only'
  const overpaying = !isLoan && !interestOnly && inputs.overpayment > 0 && interestSaved > 0
  const termMonths = Math.round(inputs.termYears * 12 + inputs.termMonths)
  const depositPct = inputs.price > 0 ? (inputs.deposit / inputs.price) * 100 : 0

  const fields = () => (
    <div className="contents">{/* spacing comes from the shared Inputs card */}
      <div>
        <FieldTitle label={isLoan ? 'Price or amount to borrow' : 'Property price'} />
        <CurrencyInput value={inputs.price} onChange={(v) => patch({ price: v })} symbol="£" step={isLoan ? 500 : 5000} />
      </div>
      <div>
        <FieldTitle label={isLoan ? 'Deposit or part-exchange (optional)' : 'Deposit'} />
        <CurrencyInput value={inputs.deposit} onChange={(v) => patch({ deposit: v })} symbol="£" step={isLoan ? 500 : 1000} />
        {!isLoan && <FieldHint>{depositPct.toFixed(0)}% of the property price</FieldHint>}
      </div>
      <div>
        <FieldTitle label={isLoan ? 'Interest rate (APR)' : 'Interest rate'} help={isLoan ? undefined : 'The yearly interest rate your lender charges.'} />
        <PercentInput value={inputs.rate} onChange={(v) => patch({ rate: v })} />
      </div>
      <div>
        <FieldTitle label={isLoan ? 'Loan term' : 'Mortgage term'} />
        {isLoan ? (
          <div className="grid grid-cols-2 gap-2">
            <DurationInput value={inputs.termYears} onChange={(v) => patch({ termYears: v })} unit="years" max={50} />
            <DurationInput value={inputs.termMonths} onChange={(v) => patch({ termMonths: Math.min(11, v) })} unit="months" />
          </div>
        ) : (
          <DurationInput value={inputs.termYears} onChange={(v) => patch({ termYears: Math.max(1, v) })} unit="years" max={50} />
        )}
      </div>
      {!isLoan && (
        <>
          <div>
            <FieldTitle label="Repayment type" />
            <TabBar options={TYPE_OPTIONS} value={inputs.type} onChange={(v) => patch({ type: v })} />
          </div>
          {!interestOnly && (
            <div>
              <FieldTitle label="Monthly overpayment (optional)" />
              <CurrencyInput value={inputs.overpayment} onChange={(v) => patch({ overpayment: v })} symbol="£" step={50} />
            </div>
          )}
        </>
      )}
    </div>
  )

  const monthly = <ValueRow label="Monthly payment" value={money(result.monthlyPayment, 2)} />
  const totalInterest = <ValueRow label="Total interest" value={money(result.totalInterest)} />

  const mobileStats = overpaying ? (
    <>
      <ValueRow label="Interest saved" value={money(interestSaved)} />
      <ValueRow label="Mortgage-free in" value={shortDuration(result.months)} />
    </>
  ) : (
    <>
      {monthly}
      {totalInterest}
    </>
  )

  const desktopStats = isLoan ? (
    <>
      {monthly}
      {totalInterest}
      <ValueRow label="Amount borrowed" value={money(result.loan)} />
      <ValueRow label="Total repaid" value={money(result.totalRepaid)} />
      <ValueRow label="Loan term" value={shortDuration(termMonths)} />
      <ValueRow label="Interest as % of loan" value={`${result.loan > 0 ? ((result.totalInterest / result.loan) * 100).toFixed(1) : '0.0'}%`} />
    </>
  ) : (
    <>
      {monthly}
      <ValueRow label="Loan to value" value={`${result.ltv.toFixed(0)}%`} />
      {totalInterest}
      <ValueRow label="Loan amount" value={money(result.loan)} />
      {overpaying ? <ValueRow label="Interest saved" value={money(interestSaved)} /> : <ValueRow label="Total repaid" value={money(result.totalRepaid)} />}
      <ValueRow label={overpaying ? 'Mortgage-free in' : 'Mortgage term'} value={shortDuration(result.months)} />
    </>
  )

  const summary = result.loan === 0 ? (
    <>{isLoan ? 'Your deposit covers the full amount, so there\'s nothing to borrow.' : 'Your deposit covers the full price, so there\'s nothing to borrow.'}</>
  ) : termMonths === 0 ? (
    <>Enter a {isLoan ? 'loan' : 'mortgage'} term to see your repayments.</>
  ) : isLoan ? (
    <>
      Borrowing <strong>{money(result.loan)}</strong> over <strong>{longDuration(termMonths)}</strong> at{' '}
      <strong>{inputs.rate}% APR</strong>, you&apos;ll pay <strong>{money(result.monthlyPayment)}</strong> a month and{' '}
      <strong>{money(result.totalInterest)}</strong> in interest.
    </>
  ) : interestOnly ? (
    <>
      Borrowing <strong>{money(result.loan)}</strong> interest-only at <strong>{inputs.rate}%</strong>, you&apos;ll pay{' '}
      <strong>{money(result.monthlyPayment)}</strong> a month and still owe <strong>{money(result.loan)}</strong> after{' '}
      <strong>{inputs.termYears} years</strong>.
    </>
  ) : (
    <>
      Borrowing <strong>{money(result.loan)}</strong> over <strong>{inputs.termYears} years</strong> at{' '}
      <strong>{inputs.rate}%</strong>, you&apos;ll pay <strong>{money(result.monthlyPayment)}</strong> a month and{' '}
      <strong>{money(result.totalInterest)}</strong> in interest.
      {overpaying && (
        <>
          {' '}Overpaying <strong>{money(inputs.overpayment)}</strong> a month clears it in{' '}
          <strong>{longDuration(result.months)}</strong> and saves <strong>{money(interestSaved)}</strong>.
        </>
      )}
    </>
  )

  return (
    <ToolScaffold
      tool={tool}
      hasInput={hasInput}
      inputs={fields}
      mobileStats={mobileStats}
      desktopStats={desktopStats}
      summary={summary}
      chart={<MortgageChart rows={result.rows} />}
      table={<YearTable rows={result.rows} tool={tool} />}
      faqs={faqs}
      onEngage={engage}
      heading={heading}
      howItWorks={howItWorks}
      related={related}
    />
  )
}
