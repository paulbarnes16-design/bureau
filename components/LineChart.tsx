'use client'

import ChartLegend from './ui/Legend'
import { useMemo } from 'react'
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
} from 'recharts'
import { CHART_NAVY, CHART_PINK } from '@/lib/chart-colours'

interface Row { year: number; balance: number; deposits: number; cumulativeDeposits: number; interestEarned: number }

interface TooltipProps {
  active?: boolean
  payload?: Array<{ value: number; name: string; color: string }>
  label?: number
}

function CustomTooltip({ active, payload, label }: TooltipProps) {
  if (!active || !payload?.length) return null
  return (
    <div className="bg-elevated rounded-xl shadow-card p-3 text-body-small text-black">
      <p className="font-bold text-black mb-1.5">Year {label}</p>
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
  let niceStep = Math.ceil(step / mag) * mag
  const minStep = max >= 1_000_000 ? 100_000 : max >= 1_000 ? 100 : 1
  niceStep = Math.max(niceStep, minStep)
  return Array.from({ length: count }, (_, i) => Math.round(i * niceStep))
}

export default function LineChart({ rows, inflation, labels }: {
  rows: Row[]
  initialValue: number
  inflation?: boolean
  /** Override the legend names, e.g. for the pension calculator */
  labels?: { deposits: string; interest: string }
}) {
  const { ticks, domainMax, data } = useMemo(() => {
    const data = rows.map(r => ({ ...r, cumulativeInterest: r.balance - r.cumulativeDeposits }))
    const max = Math.max(...data.map(r => r.balance))
    const ticks = niceTicks(max)
    return { ticks, domainMax: ticks[ticks.length - 1] ?? max, data }
  }, [rows])

  return (
    <div className="w-full h-[284px]">
      {/* Figma Data Vis: 242px graph + 16px gap + 26px legend */}
      <ResponsiveContainer width="100%" height="100%">
        <BarChart data={data} margin={{ top: 4, right: 4, left: 0, bottom: 0 }} barCategoryGap="20%">
          <CartesianGrid stroke="rgba(0,0,0,0.06)" vertical={false} />
          <XAxis
            dataKey="year"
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
          <Tooltip content={<CustomTooltip />} cursor={{ fill: 'rgba(0,0,0,0.05)' }} />
          <Legend
            wrapperStyle={{ paddingTop: 12 }}
            content={({ payload }) => (
              <ChartLegend className="pl-10" items={(payload ?? []).map((p) => ({ label: String(p.value), color: String(p.color) }))} />
            )}
          />
          <Bar dataKey="cumulativeDeposits" name={labels?.deposits ?? 'Total deposits'} stackId="a" fill={CHART_NAVY} radius={[0, 0, 0, 0]} />
          <Bar dataKey="cumulativeInterest" name={labels?.interest ?? (inflation ? 'Real interest earned' : 'Interest earned')} stackId="a" fill={CHART_PINK} radius={[3, 3, 0, 0]} />
        </BarChart>
      </ResponsiveContainer>
    </div>
  )
}
