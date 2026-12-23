import { addDays, nextDeadline } from './deadlines'
import type { ContractInput, ContractRow } from './types'

export const ACT_SOON_DAYS = 30

/** Spreads an amount over the months it covers. One-off payments are not a running cost. */
export function perMonth(
  amount: number,
  contract: Pick<ContractInput, 'price_type' | 'billing_interval_months'>,
): number {
  if (contract.price_type === 'spot') return amount // the base fee is already per month
  return contract.billing_interval_months ? amount / contract.billing_interval_months : 0
}

/** Totals shown above the contract list. Spot energy is not included: its price changes constantly. */
export function summarize(contracts: ContractRow[], today: string) {
  const soonLimit = addDays(today, ACT_SOON_DAYS)
  let actSoon = 0
  let monthly = 0
  let extraPerYear = 0
  let hasSpot = false

  for (const contract of contracts) {
    const deadline = nextDeadline(contract, today)?.date
    if (deadline && deadline >= today && deadline <= soonLimit) actSoon += 1
    if (contract.price_type === 'spot') hasSpot = true

    const { price_amount: before, price_after_amount: after, campaign_end_date: end } = contract
    const campaignOver = end != null && end < today
    const now = campaignOver && after != null ? after : before
    if (now != null) monthly += perMonth(now, contract)
    if (!campaignOver && before != null && after != null && after > before) {
      extraPerYear += perMonth(after - before, contract) * 12
    }
  }

  return { actSoon, monthly, extraPerYear, hasSpot }
}
