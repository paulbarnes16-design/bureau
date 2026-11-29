'use client'

import { useMemo } from 'react'
import dynamic from 'next/dynamic'
import ToolScaffold from './ToolScaffold'
import type { RelatedLink } from './ui'
import { useToolState } from './useToolState'
import { CurrencyInput, DataTable, DurationInput, FieldTitle, InputTabs, ListSwitch, PercentInput, SecondaryButton, ValueRow } from './ui'
import { calculatePension, pensionCodec, type PensionInputs, type PensionMode } from '@/lib/pension'
import { calculateDrawdown, type DrawdownYear } from '@/lib/drawdown'
import type { YearRow } from '@/lib/calculate'
import type { FaqItem } from '@/lib/schemas'

const LineChart = dynamic(() => import('./LineChart'), { ssr: false })
const BarChart = dynamic(() => import('./MortgageChart'), { ssr: false })

const ph = () => (window as { posthog?: { capture: (e: string, p?: object) => void } }).posthog

const money = (n: number) => `£${Math.round(n).toLocaleString('en-GB')}`

const MODE_OPTIONS: { value: PensionMode; label: string }[] = [
  { value: 'saving', label: 'Saving' },
  { value: 'income', label: 'Retirement income' },
]

function downloadCsv(header: string[], lines: (string | number)[][], name: string) {
  const blob = new Blob([[header.join(','), ...lines.map((l) => l.join(','))].join('\n')], { type: 'text/csv' })
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = name
  a.click()
  setTimeout(() => URL.revokeObjectURL(url), 100)
  ph()?.capture('csv_exported', { tool: 'pension' })
}

function AgeTable({ head, rows, onExport }: { head: string[]; rows: (string | number)[][]; onExport: () => void }) {
  return (
    <DataTable
      columns={head}
      rows={rows.map((row) => row.map((cell) => (typeof cell === 'number' ? cell.toLocaleString('en-GB') : cell)))}
      footer={<SecondaryButton onClick={onExport}>Export to CSV</SecondaryButton>}
    />
  )
}

export default function PensionCalculator({ defaults, faqs, heading, howItWorks, related }: {
  defaults: PensionInputs
  faqs: FaqItem[]
  /** Question pages: the question, shown as the page heading until the user changes a value */
  heading?: string
  howItWorks?: FaqItem[]
  related?: RelatedLink[]
}) {
  const { inputs, patch, hasInput, engage } = useToolState(defaults, pensionCodec, 'pension')
  const income = inputs.mode === 'income'
  const saving = useMemo(() => calculatePension(inputs), [inputs])
  const drawdown = useMemo(
    () =>
      calculateDrawdown({
        pot: inputs.incomePot,
        takeLumpSum: inputs.takeLumpSum,
        startAge: inputs.retirementAge,
        untilAge: inputs.untilAge,
        growth: inputs.growth,
        fee: inputs.fee,
        adjustForInflation: inputs.adjustForInflation,
        inflationRate: inputs.inflationRate,
      }),
    [inputs],
  )
  const real = inputs.adjustForInflation
  const today = real ? " (today's money)" : ''
  const gross = inputs.taxRelief ? inputs.personal / 0.8 : inputs.personal

  const inflationField = (
    <div>
      <ListSwitch label={income ? 'Income rises with inflation' : "Show in today's money"} checked={inputs.adjustForInflation} onChange={(v) => patch({ adjustForInflation: v })} />
      {inputs.adjustForInflation && (
        <div className="mt-3">
          <FieldTitle label="Inflation rate" />
          <PercentInput value={inputs.inflationRate} onChange={(v) => patch({ inflationRate: v })} />
        </div>
      )}
    </div>
  )

  const fields = () => (
    <div className="contents">{/* spacing comes from the shared Inputs card */}
      <div className="-mt-1">
        <InputTabs options={MODE_OPTIONS} value={inputs.mode} onChange={(v) => patch({ mode: v })} />
      </div>
      {income ? (
        <>
          <div>
            <FieldTitle label="Pension pot at retirement" />
            <CurrencyInput value={inputs.incomePot} onChange={(v) => patch({ incomePot: v })} symbol="£" step={10000} />
            {/* Only offered where Saving mode is the starting point, so the projection means something */}
            {defaults.mode === 'saving' && Math.round(saving.pot) !== inputs.incomePot && (
              <button
                type="button"
                onClick={() => patch({ incomePot: Math.round(saving.pot) })}
                className="text-marginal text-black underline mt-1.5 hover:text-irn transition-colors"
              >
                Use my projected pot ({money(saving.pot)})
              </button>
            )}
          </div>
          <ListSwitch
            label="Take 25% tax-free first"
            subtitle={inputs.takeLumpSum ? `${money(drawdown.lumpSum)} as cash` : 'Draw income from the whole pot'}
            checked={inputs.takeLumpSum}
            onChange={(v) => patch({ takeLumpSum: v })}
          />
          <div className="grid grid-cols-2 gap-2">
            <div>
              <FieldTitle label="Income from age" />
              <DurationInput value={inputs.retirementAge} onChange={(v) => patch({ retirementAge: v })} unit="years" />
            </div>
            <div>
              <FieldTitle label="Make it last until" />
              <DurationInput value={inputs.untilAge} onChange={(v) => patch({ untilAge: v })} unit="years" max={120} />
            </div>
          </div>
          <div>
            <FieldTitle label="Investment growth per year" />
            <PercentInput value={inputs.growth} onChange={(v) => patch({ growth: v })} />
          </div>
          <div>
            <FieldTitle label="Annual fees" />
            <PercentInput value={inputs.fee} onChange={(v) => patch({ fee: v })} />
          </div>
          {inflationField}
        </>
      ) : (
        <>
          <div>
            <FieldTitle label="Current pension pot" />
            <CurrencyInput value={inputs.pot} onChange={(v) => patch({ pot: v })} symbol="£" step={1000} />
          </div>
          <div className="grid grid-cols-2 gap-2">
            <div>
              <FieldTitle label="Your age" />
              <DurationInput value={inputs.age} onChange={(v) => patch({ age: v })} unit="years" />
            </div>
            <div>
              <FieldTitle label="Retirement age" />
              <DurationInput value={inputs.retirementAge} onChange={(v) => patch({ retirementAge: v })} unit="years" />
            </div>
          </div>
          <div>
            <FieldTitle label="You pay in each month" />
            <CurrencyInput value={inputs.personal} onChange={(v) => patch({ personal: v })} symbol="£" step={25} />
            <div className="mt-3">
              <ListSwitch
                label="Add basic-rate tax relief"
                subtitle={inputs.taxRelief ? `£${inputs.personal.toLocaleString('en-GB')} becomes £${Math.round(gross).toLocaleString('en-GB')}` : 'Off'}
                checked={inputs.taxRelief}
                onChange={(v) => patch({ taxRelief: v })}
              />
            </div>
          </div>
          <div>
            <FieldTitle label="Employer pays in each month" />
            <CurrencyInput value={inputs.employer} onChange={(v) => patch({ employer: v })} symbol="£" step={25} />
          </div>
          <div>
            <FieldTitle label="Investment growth per year" />
            <PercentInput value={inputs.growth} onChange={(v) => patch({ growth: v })} />
          </div>
          <div>
            <FieldTitle label="Annual fees" />
            <PercentInput value={inputs.fee} onChange={(v) => patch({ fee: v })} />
          </div>
          {inflationField}
        </>
      )}
    </div>
  )

  if (income) {
    const d = drawdown
    const incomeLabel = `Monthly income${today}`
    return (
      <ToolScaffold
        tool="pension"
        hasInput={hasInput}
        inputs={fields}
        mobileStats={
          <>
            <ValueRow label={incomeLabel} value={money(d.monthlyIncome)} />
            <ValueRow label="Yearly income" value={money(Math.round(d.monthlyIncome) * 12)} />
          </>
        }
        desktopStats={
          <>
            <ValueRow label={incomeLabel} value={money(d.monthlyIncome)} />
            <ValueRow label="Yearly income" value={money(Math.round(d.monthlyIncome) * 12)} />
            <ValueRow label="Tax-free cash" value={money(d.lumpSum)} />
            <ValueRow label="Income at 4% a year" value={`${money(d.monthlyAt4)}/mo`} />
            <ValueRow label="Income lasts" value={`${d.years} yrs`} />
            <ValueRow label="Pot used for income" value={money(d.drawdownPot)} />
          </>
        }
        summary={
          d.years === 0 ? (
            <>Set &ldquo;Make it last until&rdquo; to an age after you start taking income.</>
          ) : (
            <>
              {inputs.takeLumpSum ? (
                <>After taking <strong>{money(d.lumpSum)}</strong> tax-free, the remaining <strong>{money(d.drawdownPot)}</strong></>
              ) : (
                <>A <strong>{money(inputs.incomePot)}</strong> pot</>
              )}{' '}
              could pay about <strong>{money(d.monthlyIncome)}</strong> a month from <strong>{inputs.retirementAge}</strong> to{' '}
              <strong>{inputs.untilAge}</strong>
              {real ? ', rising with inflation' : ''}, before tax.
            </>
          )
        }
        chart={
          <BarChart
            rows={d.rows}
            xKey="age"
            tooltipPrefix="Age "
            series={[{ key: 'pot', name: real ? "Pot remaining (today's money)" : 'Pot remaining', fill: '#FF5E6C' }]}
          />
        }
        table={
          <AgeTable
            head={['Age', 'Income', 'Growth', 'Pot']}
            rows={d.rows.map((r: DrawdownYear) => [r.age, r.income, r.growth, r.pot])}
            onExport={() => downloadCsv(['Age', 'Income', 'Growth', 'Pot'], d.rows.map((r) => [r.age, r.income, r.growth, r.pot]), 'bureau-pension-income.csv')}
          />
        }
        faqs={faqs}
        onEngage={engage}
        heading={heading}
        howItWorks={howItWorks}
        related={related}
      />
    )
  }

  const r = saving
  const potLabel = `Pot at ${inputs.retirementAge}`
  const lumpLabel = r.lumpSumCapped ? 'Tax-free lump sum (capped)' : 'Tax-free lump sum'

  return (
    <ToolScaffold
      tool="pension"
      hasInput={hasInput}
      inputs={fields}
      mobileStats={
        <>
          <ValueRow label={`${potLabel}${today}`} value={money(r.pot)} />
          <ValueRow label={lumpLabel} value={money(r.taxFreeLumpSum)} />
        </>
      }
      desktopStats={
        <>
          <ValueRow label={`${potLabel}${today}`} value={money(r.pot)} />
          <ValueRow label={lumpLabel} value={money(r.taxFreeLumpSum)} />
          <ValueRow label="You pay in" value={money(r.youPayIn)} />
          <ValueRow label="Employer pays in" value={money(r.employerPaysIn)} />
          <ValueRow label="Tax relief added" value={money(r.taxRelief)} />
          <ValueRow label="Income at 4% a year" value={`${money(r.monthlyIncomeAt4)}/mo`} />
        </>
      }
      summary={
        r.years === 0 ? (
          <>You&apos;re at or past your retirement age. Your pot is <strong>{money(r.pot)}</strong>.</>
        ) : (
          <>
            By <strong>{inputs.retirementAge}</strong> your pension could be worth <strong>{money(r.pot)}</strong>
            {real ? " in today's money" : ''}. Taking 4% a year would give about <strong>{money(r.monthlyIncomeAt4)}</strong> a
            month before tax, on top of any State Pension.
          </>
        )
      }
      chart={
        <LineChart
          rows={r.rows}
          initialValue={inputs.pot}
          labels={{ deposits: 'Contributions', interest: real ? 'Real growth' : 'Investment growth' }}
        />
      }
      table={
        <AgeTable
          head={['Age', 'Contributions', 'Growth', 'Pot']}
          rows={r.rows.map((row: YearRow) => [inputs.age + row.year, row.deposits, row.interestEarned, row.balance])}
          onExport={() =>
            downloadCsv(['Age', 'Contributions', 'Growth', 'Pot'], r.rows.map((row) => [inputs.age + row.year, row.deposits, row.interestEarned, row.balance]), 'bureau-pension.csv')
          }
        />
      }
      faqs={faqs}
      onEngage={engage}
      heading={heading}
      howItWorks={howItWorks}
      related={related}
    />
  )
}
