const MONTHS = ['jan', 'feb', 'mar', 'apr', 'may', 'jun', 'jul', 'aug', 'sep', 'oct', 'nov', 'dec']

/** A date at the very start of `text`: 3 Jan, 03 Jan 2026, 03 January 26, 03/01/2026, 03-01-26 or 2026-01-03. */
const DATE_AT_START = new RegExp(
  [
    String.raw`^(\d{1,2})(?:st|nd|rd|th)?[ \-.]?(${MONTHS.join('|')})[a-z]*\.?(?:[ \-.,]+(\d{4}|\d{2}))?(?![a-z\d.,:])`,
    String.raw`^(\d{1,2})[/\-.](\d{1,2})[/\-.](\d{4}|\d{2})(?!\d)`,
    String.raw`^(\d{4})-(\d{2})-(\d{2})(?!\d)`,
  ].join('|'),
  'i',
)

export interface LooseDate {
  day: number
  /** 0-based */
  month: number
  /** Missing when the statement leaves it out (e.g. "03 Jan") */
  year?: number
  /** Characters the date used at the start of the text */
  length: number
}

const fullYear = (y: string) => (y.length === 2 ? 2000 + Number(y) : Number(y))

export function dateAtStart(text: string): LooseDate | null {
  const m = DATE_AT_START.exec(text.trim())
  if (!m) return null
  const lead = text.length - text.trimStart().length
  let d: LooseDate
  if (m[1]) d = { day: Number(m[1]), month: MONTHS.indexOf(m[2].slice(0, 3).toLowerCase()), year: m[3] ? fullYear(m[3]) : undefined, length: 0 }
  else if (m[4]) d = { day: Number(m[4]), month: Number(m[5]) - 1, year: fullYear(m[6]), length: 0 }
  else d = { day: Number(m[9]), month: Number(m[8]) - 1, year: Number(m[7]), length: 0 }
  if (d.day < 1 || d.day > 31 || d.month < 0 || d.month > 11) return null
  d.length = lead + m[0].length
  return d
}

export const iso = (y: number, m: number, d: number) =>
  `${y}-${String(m + 1).padStart(2, '0')}-${String(d).padStart(2, '0')}`

export const daysBetween = (a: string, b: string) => Math.round((Date.parse(b) - Date.parse(a)) / 86_400_000)

/** All full dates (with a year) anywhere in the text, used to work out the year for dates printed without one. */
export function yearsMentioned(text: string): number[] {
  const out: number[] = []
  const re = /\b(19|20)\d{2}\b/g
  let m
  while ((m = re.exec(text))) out.push(Number(m[0]))
  return out
}
