import { nextDeadline } from './deadlines'
import type { ContractRow } from './types'

export const ACT_SOON_DAYS = 30

/** YYYY-MM-DD plus a number of days, without time-zone shifts. */
export function addDays(iso: string, days: number): string {
  const date = new Date(`${iso}T00:00:00Z`)
  date.setUTCDate(date.getUTCDate() + days)
  return date.toISOString().slice(0, 10)
}

function perYear(amount: number, contract: ContractRow): number {
  if (contract.price_period === 'month') return amount * 12
  if (contract.price_period === 'year') return amount
  return 0 // one-off prices are not a running cost
}

/** Totals shown above the contract list. Spot energy is not included: its price changes hourly. */
export function summarize(contracts: ContractRow[], today: string) {
  const soonLimit = addDays(today, ACT_SOON_DAYS)
  let actSoon = 0
  let yearly = 0
  let extraPerYear = 0
  let hasSpot = false

  for (const contract of contracts) {
    const deadline = nextDeadline(contract)
    if (deadline && deadline >= today && deadline <= soonLimit) actSoon += 1
    if (contract.price_type === 'spot') hasSpot = true
    const now = contract.price_amount
    if (now != null) yearly += perYear(now, contract)
    const after = contract.price_after_amount
    if (now != null && after != null && after > now) extraPerYear += perYear(after - now, contract)
  }

  return { actSoon, monthly: yearly / 12, extraPerYear, hasSpot }
}
