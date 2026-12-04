'use client'

import { useState, useMemo, useEffect, useRef } from 'react'
import { motion, useMotionValue, useTransform, animate } from 'framer-motion'
import dynamic from 'next/dynamic'
const ph = () => (window as { posthog?: { capture: (e: string, p?: object) => void } }).posthog
import { calculate, DEFAULT_INPUTS, type CalcInputs, type YearRow, FREQ_LABELS, FREQ_PER_YEAR } from '@/lib/calculate'
import { decodeInputs, hasCalcParams, mergeInputsIntoSearch } from '@/lib/url-params'
import InputPanel from './InputPanel'
import ToolScaffold from './ToolScaffold'
import { DataTable, SecondaryButton, ValueRow, type RelatedLink } from './ui'

const LineChart = dynamic(() => import('./LineChart'), { ssr: false })

// ── Animated number ───────────────────────────────────────────────────────────

function AnimatedValue({ value, symbol }: { value: number; symbol: string }) {
  const motionValue = useMotionValue(Number.isFinite(value) ? value : 0)
  const display = useTransform(motionValue, (v) => {
    const abs = Math.abs(v).toLocaleString('en-GB', { minimumFractionDigits: 2, maximumFractionDigits: 2 })
    return v < 0 ? `-${symbol}${abs}` : `${symbol}${abs}`
  })

  useEffect(() => {
    if (!Number.isFinite(value)) return
    // If a previous value was invalid, jump straight to the new one rather than animating from NaN
    if (!Number.isFinite(motionValue.get())) {
      motionValue.set(value)
      return
    }
    const controls = animate(motionValue, value, { duration: 0.35, ease: 'easeOut' })
    return controls.stop
  }, [motionValue, value])

  if (!Number.isFinite(value)) return <span>—</span>
  return <motion.span>{display}</motion.span>
}

// ── CSV export ─────────────────────────────────────────────────────────────────

function exportToCsv(rows: YearRow[], inputs: CalcInputs) {
  const annualDep = inputs.additionalPayments * FREQ_PER_YEAR[inputs.additionalPaymentsFreq]

  const inputBlock = [
    `Initial Investment,${inputs.initialInvestment}`,
    `Annual Interest Rate (%),${inputs.interestRate}`,
    `Compound Frequency,${inputs.compoundFreq}`,
    `Duration (Years),${inputs.durationYears}`,
    `Additional Contributions (${inputs.additionalPaymentsFreq}),${inputs.additionalPayments}`,
    `Annual Deposits,${annualDep}`,
    `Annual Fee (%),${inputs.managementFee}`,
    ``,
  ]
  const dataStartRow = inputBlock.length + 2 // +1 for header row, +1 for 1-indexing

  const rate = `($B$2/100)`
  const fee  = `(1-$B$7/100)`
  const dep  = `$B$6`

  const csvRows: string[] = [
    ...inputBlock,
    `Year,Deposits,Interest Earned,Balance`,
    `${rows[0].year},${rows[0].deposits},0,=B1`,
    ...rows.slice(1).map((r, i) => {
      const prevBal = `D${dataStartRow + i}`
      return `${r.year},${dep},=${prevBal}*${rate}*${fee},=${prevBal}*(1+${rate})*${fee}+${dep}`
    }),
  ]

  const csv = csvRows.join('\n')
  const blob = new Blob([csv], { type: 'text/csv' })
  const url = URL.createObjectURL(blob)
  try {
    const a = document.createElement('a')
    a.href = url
    a.download = 'compound-interest.csv'
    a.click()
  } finally {
    setTimeout(() => URL.revokeObjectURL(url), 100)
  }
}

// ── Main Calculator ────────────────────────────────────────────────────────────

/** Compound interest calculator, built on the shared ToolScaffold like every other calculator. */
export default function Calculator({ defaultInputs, faqs, heading, howItWorks, related }: {
  defaultInputs?: Partial<CalcInputs>
  faqs: import('@/lib/schemas').FaqItem[]
  /** Question pages: the question, shown as the page heading until the user changes a value */
  heading?: string
  howItWorks?: import('@/lib/schemas').FaqItem[]
  related?: RelatedLink[]
}) {
  const [base] = useState<CalcInputs>(() => ({ ...DEFAULT_INPUTS, ...defaultInputs }))
  // Server and first client render both use the defaults; values from the URL are
  // applied after hydration so the HTML matches and React doesn't throw a mismatch.
  const [inputs, setInputs] = useState<CalcInputs>(base)
  const [urlLoaded, setUrlLoaded] = useState(false)
  // Defaults are shown as an "Example" until the user enters values (or arrives via a shared link)
  const [hasInput, setHasInput] = useState(false)
  const hasEngaged = useRef(false)

  useEffect(() => {
    const search = window.location.search
    if (hasCalcParams(search)) {
      setInputs((prev) => decodeInputs(search, prev))
      setHasInput(true)
    }
    setUrlLoaded(true)
  }, [])

  useEffect(() => {
    if (!urlLoaded) return
    const id = setTimeout(() => {
      const qs = mergeInputsIntoSearch(window.location.search, inputs, base)
      window.history.replaceState(null, '', qs ? `?${qs}` : window.location.pathname)
    }, 300)
    return () => clearTimeout(id)
  }, [inputs, base, urlLoaded])

  const engage = () => {
    if (hasEngaged.current) return
    const posthog = ph()
    if (posthog) {
      hasEngaged.current = true
      posthog.capture('user_engaged', { tool: 'compound' })
    }
  }

  const patch = (updates: Partial<CalcInputs>) => {
    setInputs((prev) => ({ ...prev, ...updates }))
    setHasInput(true)
    engage()
  }

  const result = useMemo(() => calculate(inputs), [inputs])
  const sym = inputs.currency.symbol
  const real = inputs.adjustForInflation

  const fmtResult = (n: number) => {
    const abs = Math.abs(n).toLocaleString('en-GB', { minimumFractionDigits: 2, maximumFractionDigits: 2 })
    return n < 0 ? `-${sym}${abs}` : `${sym}${abs}`
  }

  const n = FREQ_PER_YEAR[inputs.compoundFreq]
  const nominalEAR = Math.pow(1 + inputs.interestRate / 100 / n, n) - 1
  const realEAR = real ? (1 + nominalEAR) / (1 + inputs.inflationRate / 100) - 1 : nominalEAR
  const compoundedRate = realEAR * 100
  const allTimeReturn = result.totalDeposits > 0
    ? ((result.futureValue - result.totalDeposits) / result.totalDeposits) * 100
    : 0
  const timeToDouble = realEAR > 0 ? Math.log(2) / Math.log(1 + realEAR) : Infinity
  const contributions = `${sym}${Math.round(result.totalDeposits).toLocaleString('en-GB')}`
  const doubling = isFinite(timeToDouble) ? `${timeToDouble.toFixed(1)} yrs` : '—'

  const futureValue = (
    <ValueRow label={real ? 'Real future value' : 'Future value'} value={<AnimatedValue value={result.futureValue} symbol={sym} />} copyValue={fmtResult(result.futureValue)} />
  )
  const interestEarned = (
    <ValueRow label={real ? 'Real interest earned' : 'Interest earned'} value={<AnimatedValue value={result.interestEarned} symbol={sym} />} copyValue={fmtResult(result.interestEarned)} />
  )

  const summary = (
    <>
      Over <strong>{inputs.durationYears} year{inputs.durationYears !== 1 ? 's' : ''}</strong>, starting with{' '}
      <strong>{sym}{Math.round(inputs.initialInvestment).toLocaleString('en-GB')}</strong> returning <strong>{inputs.interestRate}%</strong>{' '}
      annually and {FREQ_LABELS[inputs.additionalPaymentsFreq].toLowerCase()} contributions of{' '}
      <strong>{sym}{inputs.additionalPayments.toLocaleString('en-GB')}</strong>
      {real && <> and inflation at <strong>{inputs.inflationRate}%</strong></>}.
    </>
  )

  const interestHead = real ? 'Real interest earned' : 'Interest earned'

  const allTimeRow = <ValueRow label={real ? 'Real all time rate of return' : 'All time rate of return'} value={`${allTimeReturn.toFixed(2)}%`} />
  const compoundedRow = <ValueRow label={real ? 'Real compounded rate of return' : 'Compounded rate of return'} value={`${compoundedRate.toFixed(2)}%`} />
  const contributionsRow = <ValueRow label="Total contributions" value={contributions} />
  const doublingRow = <ValueRow label="Time to double" value={doubling} copyValue={isFinite(timeToDouble) ? doubling : null} />

  // Mobile: three swipeable pages, as before the component library rebuild
  const mobilePages = [
    { values: <>{futureValue}{interestEarned}</>, summary },
    {
      values: <>{allTimeRow}{compoundedRow}</>,
      summary: (
        <>
          Over <strong>{inputs.durationYears} year{inputs.durationYears !== 1 ? 's' : ''}</strong> your total return was{' '}
          <strong>{allTimeReturn.toFixed(1)}%</strong>, compounding at <strong>{compoundedRate.toFixed(2)}%</strong> per year.
        </>
      ),
    },
    {
      values: <>{doublingRow}{contributionsRow}</>,
      summary: (
        <>
          Your money doubles every <strong>{isFinite(timeToDouble) ? `${timeToDouble.toFixed(1)} years` : '—'}</strong>. You put in{' '}
          <strong>{contributions}</strong> of your own money.
        </>
      ),
    },
  ]

  return (
    <ToolScaffold
      tool="compound"
      hasInput={hasInput}
      heading={heading}
      tag={real ? 'Inflation adjusted' : undefined}
      inputs={() => <InputPanel values={inputs} onChange={patch} />}
      mobileStats={<>{futureValue}{interestEarned}</>}
      mobilePages={mobilePages}
      desktopStats={
        <>
          {futureValue}
          {allTimeRow}
          {interestEarned}
          {compoundedRow}
          {contributionsRow}
          {doublingRow}
        </>
      }
      summary={summary}
      chart={<LineChart rows={result.rows} initialValue={inputs.initialInvestment} inflation={real} />}
      table={
        <DataTable
          columns={['Year', 'Deposits', interestHead, 'Balance']}
          rows={result.rows.map((r) => [r.year, r.deposits.toLocaleString('en-GB'), r.interestEarned.toLocaleString('en-GB'), r.balance.toLocaleString('en-GB')])}
          footer={<SecondaryButton onClick={() => exportToCsv(result.rows, inputs)}>Export to CSV</SecondaryButton>}
        />
      }
      faqs={faqs}
      onEngage={engage}
      howItWorks={howItWorks}
      related={related}
    />
  )
}
