import { iso } from './dates'
import type { Transaction } from './types'

/** Three months of made-up transactions for "Try an example". Same every time. */
export function demoTransactions(): Transaction[] {
  let seed = 7
  const rand = () => ((seed = (seed * 16807) % 2147483647) - 1) / 2147483646
  const pick = <T,>(a: T[]) => a[Math.floor(rand() * a.length)]
  const regular: [number, string, number][] = [
    [1, 'LANDLORD RENT SO', 950],
    [1, 'CARD PAYMENT TO NETFLIX.COM', 12.99],
    [3, 'CARD PAYMENT TO SPOTIFY UK', 11.99],
    [5, 'OCTOPUS ENERGY DD', 98],
    [8, 'VIRGIN MEDIA DD', 52],
    [10, 'PUREGYM LTD DD', 24.99],
    [12, 'VODAFONE LTD DD', 18],
    [15, 'DISNEY PLUS', 7.99],
    [16, 'NOW TV', 9.99],
    [18, 'LEEDS CITY COUNCIL DD', 145],
    [20, 'ADMIRAL INSURANCE DD', 41.27],
    [22, 'AMAZON PRIME*AB12', 8.99],
    [25, 'AUDIBLE UK', 7.99],
  ]
  const out: Transaction[] = []
  let balance = 6400
  const add = (y: number, m: number, d: number, description: string, amount: number) => {
    balance = Math.round((balance + amount) * 100) / 100
    out.push({ date: iso(y, m, d), description, amount, balance })
  }
  for (const [y, m] of [[2026, 7], [2026, 8], [2026, 9]]) {
    for (let d = 1; d <= 30; d++) {
      for (const [day, desc, amt] of regular) {
        // Virgin Media goes up in the last month
        if (day === d) add(y, m, d, desc, -(desc.startsWith('VIRGIN') && m === 9 ? 58.5 : amt))
      }
      if (d === 28) add(y, m, d, 'ACME LTD SALARY', 2850)
      if (rand() < 0.35) add(y, m, d, pick(['TESCO STORES', 'SAINSBURYS S/MKT', 'ALDI STORES', 'LIDL GB']), -Math.round(rand() * 7000 + 800) / 100)
      if (rand() < 0.18) add(y, m, d, pick(['DELIVEROO', 'COSTA COFFEE', 'GREGGS', 'UBER *EATS']), -Math.round(rand() * 2500 + 300) / 100)
      if (rand() < 0.1) add(y, m, d, 'TFL TRAVEL CHARGE', -Math.round(rand() * 700 + 200) / 100)
      if (d === 14) add(y, m, d, 'AMAZON.CO.UK MARKETPLACE', -Math.round(rand() * 5000 + 1000) / 100)
      if (d === 30) add(y, m, d, 'MONTHLY ACCOUNT FEE', -3)
    }
  }
  return out
}
