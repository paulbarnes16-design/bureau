'use client'

import ChartLegend from './ui/Legend'
import { useMemo } from 'react'
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts'
import { stackColours } from '@/lib/chart-colours'

interface TooltipProps {
  prefix?: string
  active?: boolean
  payload?: Array<{ value: number; name: string; color: string }>
  label?: number
}

function CustomTooltip({ prefix = 'Year ', active, payload, label }: TooltipProps) {
  if (!active || !payload?.length) return null
  return (
    <div className="bg-elevated rounded-xl shadow-card p-3 text-body-small text-black">
      <p className="font-bold text-black mb-1.5">{prefix}{label}</p>
      {payload.map((p) => (
        <div key={p.name} className="flex items-center justify-between gap-6">
          <span style={{ color: p.color }}>{p.name}</span>
          <span className="font-bold text-black">
            {new Intl.NumberFormat('en-GB', { maximumFractionDigits: 0 }).format(p.value)}
          </span>
        </div>
      ))}
    </div>
  )
}

function fmtY(v: number) {
  if (v >= 1_000_000) return `${+(v / 1_000_000).toFixed(1)}m`
  if (v >= 1_000) return `${+(v / 1_000).toFixed(1)}k`
  return String(v)
}

function niceTicks(max: number, count = 5): number[] {
  if (max <= 0) return [0]
  const step = max / (count - 1)
  const mag = Math.pow(10, Math.floor(Math.log10(step)))
  const niceStep = Math.max(Math.ceil(step / mag) * mag, 100)
  return Array.from({ length: count }, (_, i) => Math.round(i * niceStep))
}

export interface Series {
  key: string
  name: string
  /** Optional override; by default colours come from the stack order (see lib/chart-colours) */
  fill?: string
}

const MORTGAGE_SERIES: Series[] = [
  { key: 'cumulativePrincipal', name: 'Loan repaid' },
  { key: 'cumulativeInterest', name: 'Interest paid' },
]

/**
 * Stacked bars by year. Defaults to cumulative principal and interest for repayment
 * calculators; pass `series` and `xKey` to chart other data.
 */
export default function MortgageChart({
  rows,
  series = MORTGAGE_SERIES,
  xKey = 'year',
  tooltipPrefix = 'Year ',
}: {
  rows: object[]
  series?: Series[]
  xKey?: string
  tooltipPrefix?: string
}) {
  const { ticks, domainMax } = useMemo(() => {
    const max = Math.max(...rows.map((r) => series.reduce((sum, s) => sum + ((r as Record<string, number>)[s.key] ?? 0), 0)))
    const ticks = niceTicks(max)
    return { ticks, domainMax: ticks[ticks.length - 1] ?? max }
  }, [rows, series])

  return (
    <div className="w-full h-[284px]">
      {/* Figma Data Vis: 242px graph + 16px gap + 26px legend */}
      <ResponsiveContainer width="100%" height="100%">
        <BarChart data={rows} margin={{ top: 4, right: 4, left: 0, bottom: 0 }} barCategoryGap="20%">
          <CartesianGrid stroke="rgba(0,0,0,0.06)" vertical={false} />
          <XAxis
            dataKey={xKey}
            tick={{ fontSize: 11, fill: '#000000', fontFamily: 'var(--font-ui)' }}
            axisLine={false}
            tickLine={false}
          />
          <YAxis
            tickFormatter={fmtY}
            tick={{ fontSize: 11, fill: 'rgba(0,0,0,0.7)', fontFamily: 'var(--font-ui)' }}
            axisLine={false}
            tickLine={false}
            width={40}
            ticks={ticks}
            domain={[0, domainMax]}
          />
          <Tooltip content={<CustomTooltip prefix={tooltipPrefix} />} cursor={{ fill: 'rgba(0,0,0,0.05)' }} />
          <Legend
            wrapperStyle={{ paddingTop: 12 }}
            content={({ payload }) => (
              <ChartLegend className="pl-10" items={(payload ?? []).map((p) => ({ label: String(p.value), color: String(p.color) }))} />
            )}
          />
          {series.map((s, i) => (
            <Bar
              key={s.key}
              dataKey={s.key}
              name={s.name}
              stackId="a"
              fill={s.fill ?? stackColours(series.length)[i]}
              radius={i === series.length - 1 ? [3, 3, 0, 0] : undefined}
            />
          ))}
        </BarChart>
      </ResponsiveContainer>
    </div>
  )
}
