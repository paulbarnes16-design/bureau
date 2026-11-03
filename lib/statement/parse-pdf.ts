import { dateAtStart, iso, yearsMentioned, type LooseDate } from './dates'
import type { ParseResult, TextItem, Transaction } from './types'

/**
 * Reads transactions from the text of any bank's PDF statement, without knowing the bank.
 *
 * Rows are rebuilt from text positions. A row with an amount is a transaction; its date is
 * the date at the start of the row, or the last one seen (many banks print the date once per
 * day). Money in, money out and balance columns are found from the header row when there is
 * one, otherwise from signs and from how the running balance changes.
 */

interface Cell {
  text: string
  x: number
  right: number
}

interface Line {
  cells: Cell[]
  text: string
  page: number
  y: number
}

type Column = 'out' | 'in' | 'amount' | 'balance'

const AMOUNT = /^[-−(]?\s?£?\s?\d{1,3}(?:,\d{3})*(?:\.\d{2})\)?(?:\s?(?:CR|DR|-))?$|^[-−(]?\s?£?\s?\d+\.\d{2}\)?(?:\s?(?:CR|DR|-))?$/i

const HEADERS: [Column, RegExp][] = [
  ['out', /^(paid out|money out|payments?( out)?|debits?|withdrawals?|out|spent|debit amount|paid ?out \(£\)|money out \(£\))$/i],
  ['in', /^(paid in|money in|receipts?|credits?|deposits?|in|received|credit amount|paid ?in \(£\)|money in \(£\))$/i],
  ['balance', /^(balance|balance \(£\)|running balance|balance £)$/i],
  ['amount', /^(amount|amount \(£\)|value|amount £)$/i],
]

/** Rows that carry a balance but aren't transactions */
const OPENING = /(balance brought forward|brought forward|opening balance|start balance|balance b\/f|previous balance|balance from previous)/i
const CLOSING = /(balance carried forward|carried forward|closing balance|end balance|balance c\/f)/i
const SKIP = /(^total|total (paid|money|payments|receipts)|^page \d|sort code|account number|\biban\b|\bbic\b|statement (date|period)|^date\b.*\bdescription\b)/i
const INCOME = /\b(SALARY|WAGES|PAYROLL|REFUND|INTEREST PAID|BGC|FPI|CREDIT|FROM)\b/i
const FOOTER = /(page \d+ of|www\.|\.co\.uk|\.com\b|registered in|authorised by|prudential regulation|financial conduct|financial services compensation|sort code|account no)/i

export function parseAmount(raw: string): number {
  const t = raw.replace(/\s/g, '')
  const negative = /^[-−(]/.test(t) || /DR$/i.test(t) || /-$/.test(t)
  const n = Number(t.replace(/[^\d.]/g, ''))
  return negative ? -n : n
}

/** Groups text items into rows and merges words that sit next to each other into cells. */
export function toLines(items: TextItem[]): Line[] {
  const lines: Line[] = []
  const byPage = new Map<number, TextItem[]>()
  for (const it of items) if (it.str.trim()) byPage.set(it.page, [...(byPage.get(it.page) ?? []), it])
  for (const [page, pageItems] of [...byPage].sort((a, b) => a[0] - b[0])) {
    const sorted = [...pageItems].sort((a, b) => b.y - a.y || a.x - b.x)
    let row: TextItem[] = []
    const flush = () => {
      if (!row.length) return
      row.sort((a, b) => a.x - b.x)
      const cells: Cell[] = []
      for (const it of row) {
        const last = cells[cells.length - 1]
        // A gap of less than about one character joins words into the same cell
        const charWidth = it.width / Math.max(1, it.str.length)
        if (last && it.x - last.right < Math.max(2, charWidth * 1.2)) {
          last.text += (it.x - last.right > 0.5 ? ' ' : '') + it.str
          last.right = it.x + it.width
        } else cells.push({ text: it.str, x: it.x, right: it.x + it.width })
      }
      for (const c of cells) c.text = c.text.replace(/\s+/g, ' ').trim()
      lines.push({ cells: cells.filter((c) => c.text), text: cells.map((c) => c.text).join(' '), page, y: row[0].y })
      row = []
    }
    for (const it of sorted) {
      if (row.length && Math.abs(row[0].y - it.y) > 3) flush()
      row.push(it)
    }
    flush()
  }
  return lines
}

function findHeader(line: Line): Map<Column, number> | null {
  const cols = new Map<Column, number>()
  for (const c of line.cells) {
    for (const [col, re] of HEADERS) if (re.test(c.text) && !cols.has(col)) cols.set(col, c.right)
  }
  // A header needs a balance or a money in/out column, and something else alongside it
  const useful = (cols.has('out') && cols.has('in')) || (cols.has('balance') && (cols.has('out') || cols.has('in') || cols.has('amount')))
  return useful ? cols : null
}

/** Year for a date printed without one: the statement's year, rolling back over a December–January boundary. */
function resolveYear(d: LooseDate, years: number[], last: { year: number; month: number } | null): number {
  if (d.year && (!years.length || years.some((y) => Math.abs(y - d.year!) <= 1))) return d.year
  if (last) return d.month < last.month - 6 ? last.year + 1 : d.month > last.month + 6 ? last.year - 1 : last.year
  const sorted = [...years].sort((a, b) => a - b)
  if (sorted.length) return d.month >= 9 && sorted.length > 1 && sorted[0] < sorted[sorted.length - 1] ? sorted[0] : sorted[sorted.length - 1]
  return new Date().getFullYear()
}

export function parseStatementLines(items: TextItem[]): ParseResult {
  const lines = toLines(items)
  const years = yearsMentioned(lines.map((l) => l.text).join('\n'))
  let header: Map<Column, number> | null = null
  let lastDate: string | null = null
  let lastYm: { year: number; month: number } | null = null
  let pending: { date: string | null; desc: string } | null = null
  let continuation = 0
  const raw: Row[] = []

  for (const line of lines) {
    const h = findHeader(line)
    if (h) {
      header = h
      pending = null
      continue
    }
    if (FOOTER.test(line.text) && !line.cells.some((c) => AMOUNT.test(c.text))) {
      continuation = 99
      continue
    }

    // Date at the start of the row
    let date: string | null = null
    const rest = line.cells.map((c) => ({ ...c }))
    const d = dateAtStart(line.text)
    if (d) {
      const year = resolveYear(d, years, lastYm)
      date = iso(year, d.month, d.day)
      lastYm = { year, month: d.month }
      // Remove the characters the date used from the first cells
      let toRemove = d.length - (line.text.length - line.text.trimStart().length)
      while (toRemove > 0 && rest.length) {
        const c = rest[0]
        if (c.text.length <= toRemove) {
          toRemove -= c.text.length + 1
          rest.shift()
        } else {
          c.text = c.text.slice(toRemove).trim()
          toRemove = 0
        }
      }
    }

    const amounts = rest.filter((c) => AMOUNT.test(c.text))
    const words = rest.filter((c) => !AMOUNT.test(c.text)).map((c) => c.text).join(' ').replace(/\s+/g, ' ').trim()

    if (OPENING.test(line.text) && amounts.length) {
      raw.push({ opening: parseAmount(amounts[amounts.length - 1].text) })
      if (date) lastDate = date
      continue
    }
    if (CLOSING.test(line.text) || SKIP.test(line.text)) continue

    if (!amounts.length) {
      if (date) {
        // Date and description on one row, amounts on the next
        pending = { date, desc: words }
        lastDate = date
        continuation = 0
      } else if (pending && words && pending.desc.length < 80) {
        pending.desc = `${pending.desc} ${words}`.trim()
      } else {
        const last = raw[raw.length - 1]
        if (last && !('opening' in last) && words && continuation < 1 && words.length < 60 && !FOOTER.test(words)) {
          last.description = `${last.description} ${words}`.trim()
          continuation++
        }
      }
      continue
    }

    const txDate = date ?? pending?.date ?? lastDate
    if (!txDate) continue
    const description = [pending && !date ? pending.desc : '', words].filter(Boolean).join(' ').trim()
    pending = null
    continuation = 0
    if (!description) continue
    lastDate = txDate

    const cells = amounts.map((c) => {
      let col: Column | null = null
      if (header) {
        let best = Infinity
        for (const [name, right] of header) {
          const dist = Math.abs(c.right - right)
          if (dist < best && dist < 60) {
            best = dist
            col = name
          }
        }
      }
      return { value: parseAmount(c.text), col }
    })
    raw.push({ date: txDate, description, cells })
  }

  // Statements are usually oldest first, but some list newest first; keep whichever reading balances
  const forward = resolve(raw, header !== null)
  const backward = resolve([...raw].reverse().filter((r) => !('opening' in r)), header !== null)
  const txDates = raw.flatMap((r) => ('date' in r ? [r.date] : []))
  const newestFirst = txDates.length > 1 && txDates[0] > txDates[txDates.length - 1]
  // When both readings balance equally well, go by the order of the dates
  const best =
    backward.balanceMatched > forward.balanceMatched || (backward.balanceMatched === forward.balanceMatched && newestFirst) ? backward : forward
  if (best.transactions.length > 1 && best.transactions[0].date > best.transactions[best.transactions.length - 1].date) {
    best.transactions.reverse()
  }
  return best
}

type Row = { opening: number } | { date: string; description: string; cells: { value: number; col: Column | null }[] }

/** Works out each row's amount and balance, checking each against the running balance. */
function resolve(rows: Row[], hasHeader: boolean): ParseResult {
  const txRows = rows.filter((r): r is Exclude<Row, { opening: number }> => !('opening' in r))
  // Signed amounts mean minus is money out; a negative balance (overdrawn) doesn't count
  const anyNegative = txRows.some((r) => (r.cells.length >= 2 && !hasHeader ? r.cells.slice(0, -1) : r.cells).some((c) => c.value < 0 && c.col !== 'balance'))
  let prevBalance: number | undefined
  const transactions: Transaction[] = []
  let checked = 0
  let matched = 0
  let minBalance: number | undefined
  for (const r of rows) {
    if ('opening' in r) {
      prevBalance = r.opening
      continue
    }
    let amount: number | null = null
    let balance: number | undefined
    const byCol = (col: Column) => r.cells.find((c) => c.col === col)
    if (hasHeader && r.cells.some((c) => c.col)) {
      const out = byCol('out')
      const inn = byCol('in')
      const amt = byCol('amount')
      balance = byCol('balance')?.value
      if (out) amount = -Math.abs(out.value)
      else if (inn) amount = Math.abs(inn.value)
      else if (amt) amount = amt.value
    } else {
      const vals = r.cells.map((c) => c.value)
      if (vals.length >= 2) balance = vals[vals.length - 1]
      amount = vals[0]
      if (vals.length >= 2 && prevBalance !== undefined && balance !== undefined) {
        // Decide the direction from how the balance moved
        const a = Math.abs(amount)
        if (Math.abs(prevBalance - a - balance) < 0.011) amount = -a
        else if (Math.abs(prevBalance + a - balance) < 0.011) amount = a
      } else if (!anyNegative) amount = INCOME.test(r.description) ? Math.abs(amount) : -Math.abs(amount)
    }
    if (amount === null) continue
    if (balance !== undefined && prevBalance !== undefined) {
      checked++
      if (Math.abs(prevBalance + amount - balance) < 0.011) matched++
      else if (Math.abs(prevBalance - amount - balance) < 0.011) {
        // Column read the wrong way round
        amount = -amount
        matched++
      }
    }
    if (balance !== undefined) {
      prevBalance = balance
      minBalance = minBalance === undefined ? balance : Math.min(minBalance, balance)
    }
    transactions.push({ date: r.date, description: r.description, amount, balance })
  }

  return { transactions, balanceChecked: checked, balanceMatched: matched, minBalance }
}
