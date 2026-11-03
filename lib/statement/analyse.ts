import { daysBetween } from './dates'
import { CATEGORY, identify, isRegularMarker, type Category } from './merchants'
import type { Transaction } from './types'

export type Frequency = 'weekly' | 'monthly' | 'quarterly' | 'yearly' | 'once'

export interface RegularPayment {
  key: string
  name: string
  category: Category
  kind: 'subscription' | 'bill' | 'other'
  frequency: Frequency
  /** Most recent amount paid, as a positive number */
  amount: number
  monthlyCost: number
  yearlyCost: number
  payments: Transaction[]
  /** Set when the latest payment is more than 2% higher than the first */
  priceRise?: { from: number; to: number }
}

export interface CategoryTotal {
  category: Category
  label: string
  total: number
  monthly: number
}

export interface Analysis {
  from: string
  to: string
  days: number
  months: number
  moneyIn: number
  moneyOut: number
  regular: RegularPayment[]
  spending: CategoryTotal[]
  fees: number
  transactionCount: number
}

const MONTHLY_FACTOR: Record<Frequency, number> = { weekly: 52 / 12, monthly: 1, quarterly: 1 / 3, yearly: 1 / 12, once: 1 }

function frequencyOf(dates: string[]): Frequency | null {
  // Two payments on the same day (e.g. two accounts) count as one date
  const unique = [...new Set(dates)]
  if (unique.length < 2) return null
  const gaps = unique.slice(1).map((d, i) => daysBetween(unique[i], d)).sort((a, b) => a - b)
  const median = gaps[Math.floor(gaps.length / 2)]
  if (median >= 5 && median <= 9) return 'weekly'
  if (median >= 24 && median <= 37) return 'monthly'
  if (median >= 80 && median <= 100) return 'quarterly'
  if (median >= 340 && median <= 390) return 'yearly'
  return null
}

/**
 * Combines several statements, dropping rows that appear in more than one (overlapping dates or formats).
 * Within one statement, identical rows are real repeats, so each row is kept as many times as
 * the file that has it most often.
 */
export function combine(files: Transaction[][]): Transaction[] {
  // Matched on the payee rather than the exact wording, so a PDF and a CSV of the same month overlap too
  const key = (t: Transaction) => `${t.date}|${t.amount.toFixed(2)}|${identify(t.description, t.amount).key}`
  const most = new Map<string, { count: number; t: Transaction }>()
  for (const file of files) {
    const counts = new Map<string, number>()
    for (const t of file) counts.set(key(t), (counts.get(key(t)) ?? 0) + 1)
    for (const t of file) {
      const k = key(t)
      if ((most.get(k)?.count ?? 0) < counts.get(k)!) most.set(k, { count: counts.get(k)!, t })
    }
  }
  const out: Transaction[] = []
  for (const { count, t } of most.values()) for (let i = 0; i < count; i++) out.push(t)
  return out.sort((a, b) => a.date.localeCompare(b.date))
}

export function analyse(txs: Transaction[]): Analysis {
  const sorted = [...txs].sort((a, b) => a.date.localeCompare(b.date))
  const from = sorted[0]?.date ?? ''
  const to = sorted[sorted.length - 1]?.date ?? ''
  const days = from ? daysBetween(from, to) + 1 : 0
  const months = Math.max(1, days / 30.44)

  const groups = new Map<string, { name: string; category: Category; txs: Transaction[]; marked: boolean }>()
  const spendingTotals = new Map<Category, number>()
  let moneyIn = 0
  let moneyOut = 0
  let fees = 0
  for (const t of sorted) {
    const m = identify(t.description, t.amount)
    if (t.amount > 0) {
      moneyIn += t.amount
      continue
    }
    moneyOut += -t.amount
    if (m.category === 'fees') fees += -t.amount
    if (m.category !== 'transfers') spendingTotals.set(m.category, (spendingTotals.get(m.category) ?? 0) - t.amount)
    const g = groups.get(m.key) ?? { name: m.name, category: m.category, txs: [], marked: false }
    g.txs.push(t)
    g.marked ||= isRegularMarker(t.description)
    groups.set(m.key, g)
  }

  const regular: RegularPayment[] = []
  for (const [key, g] of groups) {
    const meta = CATEGORY[g.category]
    // Everyday spending varies; only subscriptions, bills and payments marked as direct debits count as regular
    if (meta.kind === 'spending' && g.category !== 'other') continue
    if (g.category === 'transfers' || g.category === 'fees') continue
    const amounts = g.txs.map((t) => -t.amount)
    const latest = amounts[amounts.length - 1]
    let frequency = frequencyOf(g.txs.map((t) => t.date))
    const steady = Math.max(...amounts) / Math.max(0.01, Math.min(...amounts)) <= 1.3

    if (g.txs.length >= 2 && frequency && (steady || meta.kind !== 'spending')) {
      // regular
    } else if (g.txs.length === 1 && (meta.kind === 'subscription' || meta.kind === 'bill' || g.marked)) {
      // Seen once: in a short statement it's probably monthly; over a longer one, yearly or recently started
      frequency = days <= 45 ? 'monthly' : 'once'
    } else if (g.txs.length >= 2 && g.marked && steady) {
      frequency = 'monthly'
    } else continue

    if (g.category === 'other' && !g.marked && !(frequency === 'monthly' && steady && g.txs.length >= 2)) continue
    const monthlyCost = frequency === 'once' ? latest / 12 : latest * MONTHLY_FACTOR[frequency]
    const first = amounts[0]
    regular.push({
      key,
      name: g.name,
      category: g.category,
      kind: meta.kind === 'subscription' ? 'subscription' : meta.kind === 'bill' ? 'bill' : 'other',
      frequency,
      amount: latest,
      monthlyCost,
      yearlyCost: monthlyCost * 12,
      payments: g.txs,
      priceRise: amounts.length >= 2 && latest > first * 1.02 ? { from: first, to: latest } : undefined,
    })
  }
  regular.sort((a, b) => b.yearlyCost - a.yearlyCost)

  const spending = [...spendingTotals]
    .map(([category, total]) => ({ category, label: CATEGORY[category].label, total, monthly: total / months }))
    .sort((a, b) => b.total - a.total)

  return { from, to, days, months, moneyIn, moneyOut, regular, spending, fees, transactionCount: sorted.length }
}
