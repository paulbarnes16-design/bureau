import { dateAtStart, iso } from './dates'
import { parseAmount } from './parse-pdf'
import type { ParseResult, Transaction } from './types'

/** Splits CSV text into rows, handling quoted fields with commas and line breaks. */
export function csvRows(text: string): string[][] {
  const rows: string[][] = []
  let row: string[] = []
  let field = ''
  let quoted = false
  const delimiter = (text.split('\n')[0].match(/\t/g)?.length ?? 0) > (text.split('\n')[0].match(/,/g)?.length ?? 0) ? '\t' : ','
  for (let i = 0; i < text.length; i++) {
    const ch = text[i]
    if (quoted) {
      if (ch === '"' && text[i + 1] === '"') {
        field += '"'
        i++
      } else if (ch === '"') quoted = false
      else field += ch
    } else if (ch === '"') quoted = true
    else if (ch === delimiter) {
      row.push(field)
      field = ''
    } else if (ch === '\n' || ch === '\r') {
      if (ch === '\r' && text[i + 1] === '\n') i++
      row.push(field)
      if (row.some((f) => f.trim())) rows.push(row)
      row = []
      field = ''
    } else field += ch
  }
  row.push(field)
  if (row.some((f) => f.trim())) rows.push(row)
  return rows.map((r) => r.map((f) => f.trim()))
}

const COLS = {
  date: /^(transaction )?date$|^date posted$|^posting date$|^completed date$/i,
  // Merchant or payee comes first, then general descriptions
  name: /^(name|counter ?party|payee|merchant|merchant name)$/i,
  description: /^(transaction )?(description|details|narrative|memo|particulars|reference|transaction details)$/i,
  amount: /^(amount|value|amount \(gbp\)|amount\(gbp\)|amount gbp|transaction amount)$/i,
  out: /^(paid out|money out|debit|debits|debit amount|withdrawals?|out)$/i,
  in: /^(paid in|money in|credit|credits|credit amount|deposits?|in)$/i,
  balance: /^(balance|balance \(gbp\)|running balance)$/i,
  // Kept for spotting direct debits and standing orders
  type: /^(transaction )?type$/i,
}

function toIso(raw: string): string | null {
  const d = dateAtStart(raw)
  if (!d || !d.year) return null
  return iso(d.year, d.month, d.day)
}

/**
 * Reads a CSV export from any bank. The header row is found by its column names; files
 * without one (e.g. date, description, amount) are read by spotting which columns hold
 * dates and amounts.
 */
export function parseStatementCsv(text: string): ParseResult {
  const rows = csvRows(text.replace(/^﻿/, ''))
  const headerIdx = rows.findIndex((r) => r.some((c) => COLS.date.test(c)) && r.some((c) => COLS.amount.test(c) || COLS.out.test(c) || COLS.in.test(c)))
  const find = (header: string[], re: RegExp) => header.findIndex((c) => re.test(c))

  let col: Record<keyof typeof COLS, number>
  let body: string[][]
  if (headerIdx >= 0) {
    const header = rows[headerIdx]
    col = Object.fromEntries(Object.entries(COLS).map(([k, re]) => [k, find(header, re)])) as typeof col
    body = rows.slice(headerIdx + 1)
  } else {
    // No header: the first column with dates, the last with amounts, the longest text column
    const sample = rows.slice(0, 20)
    const width = Math.max(...sample.map((r) => r.length))
    const share = (i: number, test: (v: string) => boolean) => sample.filter((r) => r[i] && test(r[i])).length / sample.length
    const dateCol = [...Array(width).keys()].find((i) => share(i, (v) => !!toIso(v)) > 0.6) ?? 0
    const amountCols = [...Array(width).keys()].filter((i) => share(i, (v) => /^-?£?[\d,]+\.\d{2}$/.test(v)) > 0.6)
    const textCol = [...Array(width).keys()].filter((i) => i !== dateCol && !amountCols.includes(i))
      .sort((a, b) => sample.reduce((s, r) => s + (r[b]?.length ?? 0), 0) - sample.reduce((s, r) => s + (r[a]?.length ?? 0), 0))[0] ?? 1
    col = { date: dateCol, name: -1, description: textCol, amount: amountCols[0] ?? -1, out: -1, in: -1, balance: amountCols.length > 1 ? amountCols[amountCols.length - 1] : -1, type: -1 }
    body = rows
  }

  const transactions: Transaction[] = []
  let minBalance: number | undefined
  let checked = 0
  let matched = 0
  const num = (v: string | undefined) => (v && /\d/.test(v) ? parseAmount(v) : null)
  for (const r of body) {
    const date = toIso(r[col.date] ?? '')
    if (!date) continue
    const type = col.type >= 0 && /^(DD|SO|STO|direct debit|standing order)$/i.test(r[col.type] ?? '') ? r[col.type] : ''
    const description = [col.name >= 0 ? r[col.name] : '', col.description >= 0 ? r[col.description] : '', type]
      .filter(Boolean)
      .filter((v, i, a) => a.indexOf(v) === i)
      .join(' · ')
    let amount: number | null = null
    if (col.amount >= 0) amount = num(r[col.amount])
    else {
      const out = num(r[col.out])
      const inn = num(r[col.in])
      if (out) amount = -Math.abs(out)
      else if (inn) amount = Math.abs(inn)
    }
    if (amount === null || !description) continue
    const balance = col.balance >= 0 ? num(r[col.balance]) ?? undefined : undefined
    if (balance !== undefined) minBalance = minBalance === undefined ? balance : Math.min(minBalance, balance)
    transactions.push({ date, description, amount, balance })
  }

  // Oldest first, then check the running balance where there is one
  if (transactions.length > 1 && transactions[0].date > transactions[transactions.length - 1].date) transactions.reverse()
  for (let i = 1; i < transactions.length; i++) {
    const [a, b] = [transactions[i - 1], transactions[i]]
    if (a.balance === undefined || b.balance === undefined) continue
    checked++
    if (Math.abs(a.balance + b.amount - b.balance) < 0.011) matched++
  }
  return { transactions, balanceChecked: checked, balanceMatched: matched, minBalance }
}
