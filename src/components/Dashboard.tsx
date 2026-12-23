import { useState, type ReactNode } from 'react'
import { formatDate, formatEuro, type Language } from '../i18n/context'
import type { Dictionary } from '../i18n/en'
import { useLanguage } from '../i18n/useLanguage'
import { byNextDeadline, daysBetween, nextDeadline, type Deadline } from '../lib/deadlines'
import { ACT_SOON_DAYS, summarize } from '../lib/summary'
import type { ContractRow } from '../lib/types'
import { ContractList } from './ContractList'
import { YearLine } from './YearLine'

/** What happens at the deadline, in one sentence. */
function reason(contract: ContractRow, deadline: Deadline, t: Dictionary, lang: Language): string {
  const { provider_name: name, price_amount: now, price_after_amount: after, campaign_end_date } = contract
  if (deadline.kind === 'campaign') {
    const date = formatDate(campaign_end_date!, lang)
    return now != null && after != null
      ? t.next.priceChanges(name, formatEuro(now, lang), formatEuro(after, lang), date)
      : t.next.campaignEnds(name, date)
  }
  return t.next[deadline.kind](name, formatDate(deadline.date, lang))
}

interface DashboardProps {
  contracts: ContractRow[]
  today: string
  /** Buttons for adding contracts, shown next to the list heading. */
  actions?: ReactNode
}

/** The next thing to do, the year ahead, what it all costs, and the list. */
export function Dashboard({ contracts, today, actions }: DashboardProps) {
  const { t, lang } = useLanguage()
  const [activeId, setActiveId] = useState<string | null>(null)

  if (contracts.length === 0) {
    return (
      <>
        <h1 className="mt-6 text-3xl font-bold text-ink-950">{t.contracts.title}</h1>
        <p className="mb-6 mt-2 text-ink-700">{t.contracts.empty}</p>
        {actions}
      </>
    )
  }

  const summary = summarize(contracts, today)
  const upcoming = [...contracts]
    .sort(byNextDeadline(today))
    .flatMap((contract) => {
      const deadline = nextDeadline(contract, today)
      return deadline && deadline.date >= today ? [{ contract, deadline }] : []
    })
  const next = upcoming[0]
  const days = next ? daysBetween(today, next.deadline.date) : null
  const soon = days !== null && days <= ACT_SOON_DAYS

  return (
    <div className="appear">
      <h1 className="mt-6 text-3xl font-bold text-ink-950 sm:text-4xl">
        {soon ? t.timeLeft(days) : t.next.nothing(ACT_SOON_DAYS)}
      </h1>
      {next && (
        <p className="mt-2 max-w-[52ch] text-base text-ink-700">
          {reason(next.contract, next.deadline, t, lang)}
          {summary.actSoon > 1 && ` ${t.next.others(summary.actSoon - 1)}`}
        </p>
      )}

      <YearLine
        marks={upcoming.map(({ contract, deadline }) => ({ id: contract.id, date: deadline.date }))}
        today={today}
        activeId={activeId}
      />

      <dl className="mt-7 flex flex-wrap gap-x-12 gap-y-4 text-sm">
        <div>
          <dt className="text-ink-500">{t.dashboard.monthly}</dt>
          <dd className="text-lg font-semibold tabular-nums text-ink-950">{formatEuro(summary.monthly, lang)}</dd>
          {summary.hasSpot && <dd className="text-xs text-ink-500">{t.dashboard.spotNote}</dd>}
        </div>
        {summary.extraPerYear > 0 && (
          <div>
            <dt className="text-ink-500">{t.dashboard.extra}</dt>
            <dd className="text-lg font-semibold tabular-nums text-ink-950">{formatEuro(summary.extraPerYear, lang)}</dd>
          </div>
        )}
      </dl>

      <div className="mt-12 flex flex-wrap items-center justify-between gap-x-4 gap-y-3">
        <h2 className="text-xl font-bold text-ink-950">{t.contracts.title}</h2>
        {actions}
      </div>
      <ContractList contracts={contracts} today={today} onActive={setActiveId} />
    </div>
  )
}
