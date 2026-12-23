import type { ContractRow } from './types'

export type DeadlineKind = 'campaign' | 'notice' | 'end'
export interface Deadline { date: string; kind: DeadlineKind }

/** YYYY-MM-DD plus a number of days, without time-zone shifts. */
export function addDays(iso: string, days: number): string {
  const date = new Date(`${iso}T00:00:00Z`)
  date.setUTCDate(date.getUTCDate() + days)
  return date.toISOString().slice(0, 10)
}

/** Whole days from one date to another; negative when it has passed. */
export function daysBetween(from: string, to: string): number {
  return Math.round((Date.parse(to) - Date.parse(from)) / 86_400_000)
}

function deadlines(contract: ContractRow): Deadline[] {
  const found: Deadline[] = []
  if (contract.campaign_end_date) {
    // An open-ended contract can be left before the price rises, but notice must be given first.
    const notice = contract.term_type === 'open_ended' ? contract.notice_period_days ?? 0 : 0
    found.push({ kind: 'campaign', date: addDays(contract.campaign_end_date, -notice) })
  }
  if (contract.notice_deadline) found.push({ kind: 'notice', date: contract.notice_deadline })
  else if (contract.term_type !== 'open_ended' && contract.end_date) {
    found.push({ kind: 'end', date: contract.end_date })
  }
  return found.sort((a, b) => a.date.localeCompare(b.date))
}

/**
 * The date to act by: the first one still ahead, otherwise the latest one that
 * passed. (notice_deadline itself is computed in the database.)
 */
export function nextDeadline(contract: ContractRow, today: string): Deadline | null {
  const all = deadlines(contract)
  return all.find((d) => d.date >= today) ?? all.at(-1) ?? null
}

/** Sorts by next deadline, earliest first; contracts without one go last. */
export function byNextDeadline(today: string) {
  return (a: ContractRow, b: ContractRow): number => {
    const da = nextDeadline(a, today)?.date
    const db = nextDeadline(b, today)?.date
    if (da === db) return a.provider_name.localeCompare(b.provider_name)
    if (!da) return 1
    if (!db) return -1
    return da < db ? -1 : 1
  }
}

/** Today as YYYY-MM-DD in the user's local time zone. */
export function todayIso(): string {
  const now = new Date()
  return new Date(now.getTime() - now.getTimezoneOffset() * 60_000).toISOString().slice(0, 10)
}
