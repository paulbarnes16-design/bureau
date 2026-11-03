import { parseStatementCsv } from './parse-csv'
import { parseStatementLines } from './parse-pdf'
import type { ParseResult, TextItem } from './types'

export class StatementError extends Error {
  constructor(public reason: 'password' | 'no-text' | 'no-transactions' | 'unsupported', message: string) {
    super(message)
  }
}

// A variable, so TypeScript and the bundler leave the import alone
const PDFJS_URL = '/pdf.min.mjs'

/** Reads a PDF in the browser with pdf.js. The file never leaves the device. */
async function pdfItems(file: File): Promise<TextItem[]> {
  // Loaded as a plain file from /public: Next's bundler can't handle pdf.js's module format
  const pdfjs: typeof import('pdfjs-dist') = await import(/* webpackIgnore: true */ PDFJS_URL)
  pdfjs.GlobalWorkerOptions.workerSrc = '/pdf.worker.min.mjs'
  let doc
  try {
    doc = await pdfjs.getDocument({ data: new Uint8Array(await file.arrayBuffer()), isEvalSupported: false }).promise
  } catch (e) {
    if ((e as { name?: string }).name === 'PasswordException') {
      throw new StatementError('password', 'This PDF is password-protected. Download it again without a password, or save a copy without one.')
    }
    throw e
  }
  const items: TextItem[] = []
  for (let p = 1; p <= doc.numPages; p++) {
    const page = await doc.getPage(p)
    const content = await page.getTextContent()
    for (const it of content.items) {
      if ('str' in it) items.push({ str: it.str, x: it.transform[4], y: it.transform[5], width: it.width, page: p })
    }
  }
  if (!items.some((i) => /\d/.test(i.str))) {
    throw new StatementError('no-text', 'This PDF looks like a scan or photo, so there is no text to read. Download the statement from online banking instead.')
  }
  return items
}

export async function readStatement(file: File): Promise<ParseResult & { source: 'pdf' | 'csv' }> {
  const name = file.name.toLowerCase()
  let result: ParseResult
  let source: 'pdf' | 'csv'
  if (name.endsWith('.pdf') || file.type === 'application/pdf') {
    result = parseStatementLines(await pdfItems(file))
    source = 'pdf'
  } else if (/\.(csv|txt|tsv)$/.test(name) || file.type.startsWith('text/')) {
    result = parseStatementCsv(await file.text())
    source = 'csv'
  } else {
    throw new StatementError('unsupported', 'Use a PDF or CSV bank statement.')
  }
  if (!result.transactions.length) {
    throw new StatementError('no-transactions', 'We couldn\'t find any transactions in this file.')
  }
  return { ...result, source }
}
