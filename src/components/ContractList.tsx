import { useState } from 'react'
import { formatDate, formatEuro, formatNumber, type Language } from '../i18n/context'
import type { Dictionary } from '../i18n/en'
import { useLanguage } from '../i18n/useLanguage'
import { cn } from '../lib/cn'
import { byNextDeadline, daysBetween, nextDeadline } from '../lib/deadlines'
import { ACT_SOON_DAYS, perMonth } from '../lib/summary'
import type { ContractRow } from '../lib/types'

/** "Spot price 0.49 c/kWh + €3.90/month" or "€19.90 every month, then €29.90". */
function priceText(contract: ContractRow, t: Dictionary, lang: Language): string | null {
  const { price_amount, price_after_amount, spot_margin_cents_kwh, billing_interval_months } = contract
  const amount = price_amount != null ? formatEuro(price_amount, lang) : null
  let text: string | null
  if (contract.price_type === 'spot' && spot_margin_cents_kwh != null) {
    text = t.spotPrice(formatNumber(spot_margin_cents_kwh, lang), amount)
  } else {
    text = amount && `${amount} ${billing_interval_months ? t.intervals[billing_interval_months] : t.oneOff}`
  }
  if (!text) return null
  return price_after_amount != null ? t.dashboard.then(text, formatEuro(price_after_amount, lang)) : text
}

/** The rest of the contract, shown when a row is opened. */
function details(contract: ContractRow, t: Dictionary, lang: Language): [string, string][] {
  const rows: [string, string | null][] = [
    [t.form.termType, t.termTypes[contract.term_type]],
    [t.form.campaignEnd, contract.campaign_end_date && formatDate(contract.campaign_end_date, lang)],
    [
      contract.term_type === 'auto_renewing' ? t.form.renewalDate : t.form.endDate,
      contract.end_date && formatDate(contract.end_date, lang),
    ],
    [t.details.notice, contract.notice_period_days != null ? t.details.days(contract.notice_period_days) : t.details.unknown],
    [
      t.details.perYear,
      contract.price_amount != null && contract.price_type !== 'spot' && contract.billing_interval_months
        ? formatEuro(perMonth(contract.price_amount, contract) * 12, lang)
        : null,
    ],
  ]
  return rows.filter((row): row is [string, string] => row[1] != null)
}

function When({ contract, today }: { contract: ContractRow; today: string }) {
  const { t, lang } = useLanguage()
  const deadline = nextDeadline(contract, today)
  if (!deadline) {
    return <span className="text-ink-500">{contract.term_type === 'open_ended' ? t.contracts.cancelAnytime : t.contracts.noDeadline}</span>
  }
  const days = daysBetween(today, deadline.date)
  const date = formatDate(deadline.date, lang)
  if (days < 0) {
    return <><span className="block font-semibold text-danger">{t.contracts.overdue}</span><span className="text-ink-500">{date}</span></>
  }
  return (
    <>
      <span className={cn('block', days <= ACT_SOON_DAYS ? 'font-semibold text-ink-950' : 'text-ink-700')}>{t.timeLeft(days)}</span>
      <span className="text-ink-500">{t.contracts.deadlines[deadline.kind]} {date}</span>
    </>
  )
}

interface ContractListProps {
  contracts: ContractRow[]
  today: string
  /** Called with the contract being pointed at or focused. */
  onActive?: (id: string | null) => void
}

/** Contracts sorted by the next date to act by. A row opens to show the rest. */
export function ContractList({ contracts, today, onActive }: ContractListProps) {
  const { t, lang } = useLanguage()
  const [openId, setOpenId] = useState<string | null>(null)

  return (
    <ul className="mt-3">
      {[...contracts].sort(byNextDeadline(today)).map((contract) => {
        const open = openId === contract.id
        return (
          <li
            key={contract.id}
            onPointerEnter={() => onActive?.(contract.id)}
            onPointerLeave={() => onActive?.(null)}
            onFocus={() => onActive?.(contract.id)}
            onBlur={() => onActive?.(null)}
            // The highlight reaches past the text column, so the text itself never moves.
            className={cn(
              '-mx-3 rounded-xl border-b border-transparent px-3 transition-colors sm:-mx-4 sm:px-4',
              open ? 'bg-surface shadow-raised' : 'hover:bg-ink-900/4',
            )}
          >
            <button
              type="button"
              aria-expanded={open}
              aria-controls={`contract-${contract.id}`}
              onClick={() => setOpenId(open ? null : contract.id)}
              className="grid w-full grid-cols-[1fr_auto] items-start gap-x-4 rounded-xl py-3.5 text-left text-sm"
            >
              <span>
                <span className="block text-base font-semibold text-ink-950">{contract.provider_name}</span>
                <span className="block text-ink-500">{priceText(contract, t, lang) ?? t.categories[contract.category]}</span>
              </span>
              <span className="max-w-40 pt-0.5 text-right sm:max-w-none"><When contract={contract} today={today} /></span>
            </button>
            <div
              id={`contract-${contract.id}`}
              inert={!open}
              className={cn(
                'grid transition-[grid-template-rows,opacity] duration-300 ease-out-soft',
                open ? 'grid-rows-[1fr]' : 'grid-rows-[0fr] opacity-0',
              )}
            >
              <dl className="grid grid-cols-2 gap-x-4 overflow-hidden text-sm sm:grid-cols-3">
                {details(contract, t, lang).map(([label, value]) => (
                  <div key={label} className="pb-4">
                    <dt className="text-ink-500">{label}</dt>
                    <dd className="font-medium text-ink-950">{value}</dd>
                  </div>
                ))}
              </dl>
            </div>
          </li>
        )
      })}
    </ul>
  )
}
