/** One transaction read from a statement. Amounts are signed: money out is negative. */
export interface Transaction {
  /** yyyy-mm-dd */
  date: string
  description: string
  amount: number
  /** Running balance after this transaction, when the statement shows one */
  balance?: number
}

/** A piece of text on a PDF page, in PDF units (y grows upwards). */
export interface TextItem {
  str: string
  x: number
  y: number
  width: number
  page: number
}

export interface ParseResult {
  transactions: Transaction[]
  /** Rows whose running balance matched the previous balance plus the amount */
  balanceChecked: number
  balanceMatched: number
  /** Lowest balance seen, when the statement shows balances */
  minBalance?: number
}
