import { useState } from 'react'
import { formatDate, formatEuro, formatNumber, type Language } from '../i18n/context'
import type { Dictionary } from '../i18n/en'
import { useLanguage } from '../i18n/useLanguage'
import { cn } from '../lib/cn'
import { byNextDeadline, daysBetween, nextDeadline } from '../lib/deadlines'
import { ACT_SOON_DAYS } from '../lib/summary'
import type { ContractRow } from '../lib/types'

/** "0.49 c/kWh + €3.90/month" or "€19.90/month". */
function priceText(contract: ContractRow, t: Dictionary, lang: Language): string | null {
  const { price_amount, spot_margin_cents_kwh, billing_interval_months } = contract
  const amount = price_amount != null ? formatEuro(price_amount, lang) : null
  if (contract.price_type === 'spot' && spot_margin_cents_kwh != null) {
    return t.spotPrice(formatNumber(spot_margin_cents_kwh, lang), amount)
  }
  return amount && `${amount}${billing_interval_months ? t.intervals[billing_interval_months] : ''}`
}

/** The rest of the contract, shown when a row is opened. Empty fields are left out. */
function details(contract: ContractRow, today: string, t: Dictionary, lang: Language): [string, string][] {
  const deadline = nextDeadline(contract, today)
  const date = (iso: string | null) => iso && iso !== deadline?.date ? formatDate(iso, lang) : null
  const rows: [string, string | null][] = [
    [deadline ? t.contracts.deadlines[deadline.kind] : '', deadline && formatDate(deadline.date, lang)],
    [t.form.campaignEnd, date(contract.campaign_end_date)],
    [t.details.priceAfter, contract.price_after_amount != null ? formatEuro(contract.price_after_amount, lang) : null],
    [contract.term_type === 'auto_renewing' ? t.form.renewalDate : t.form.endDate, date(contract.end_date)],
    [t.details.notice, contract.notice_period_days != null ? t.details.days(contract.notice_period_days) : null],
    [t.form.termType, t.termTypes[contract.term_type]],
  ]
  return rows.filter((row): row is [string, string] => row[1] != null)
}

function When({ contract, today }: { contract: ContractRow; today: string }) {
  const { t, lang } = useLanguage()
  const deadline = nextDeadline(contract, today)
  if (!deadline) {
    return contract.term_type === 'open_ended' ? null : <span className="text-ink-500">{t.contracts.noDeadline}</span>
  }
  const days = daysBetween(today, deadline.date)
  if (days < 0) return <span className="font-semibold text-danger">{t.contracts.overdue}</span>
  if (days <= ACT_SOON_DAYS) return <span className="font-semibold text-ink-950">{t.timeLeft(days)}</span>
  return <span className="text-ink-500">{formatDate(deadline.date, lang)}</span>
}

interface ContractListProps {
  contracts: ContractRow[]
  today: string
  /** Called with the contract being pointed at or focused. */
  onActive?: (id: string | null) => void
  onEdit: (contract: ContractRow) => void
  onDelete: (contract: ContractRow) => void
}

/** Contracts sorted by the next date to act by. A row opens to show the rest. */
export function ContractList({ contracts, today, onActive, onEdit, onDelete }: ContractListProps) {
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
            <div className="flex items-center gap-1">
              <button
                type="button"
                aria-expanded={open}
                aria-controls={`contract-${contract.id}`}
                onClick={() => setOpenId(open ? null : contract.id)}
                className="grid min-w-0 flex-1 grid-cols-[1fr_auto] items-center gap-x-4 rounded-xl py-3.5 text-left text-sm"
              >
                <span className="min-w-0">
                  <span className="block text-base font-semibold text-ink-950">{contract.provider_name}</span>
                  <span className="block text-ink-500">{priceText(contract, t, lang) ?? t.categories[contract.category]}</span>
                </span>
                <span className="text-right"><When contract={contract} today={today} /></span>
              </button>
              <button
                type="button"
                aria-label={t.contracts.edit(contract.provider_name)}
                title={t.contracts.edit(contract.provider_name)}
                onClick={() => onEdit(contract)}
                className="-mr-3 grid size-11 shrink-0 place-items-center rounded-full text-ink-500 transition hover:bg-ink-900/8 hover:text-ink-950 active:scale-90"
              >
                <svg viewBox="0 0 20 20" aria-hidden fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" className="size-5">
                  <path d="m3.5 16.5.8-3.4 8.9-8.9a1.8 1.8 0 0 1 2.6 2.6l-8.9 8.9-3.4.8ZM11.8 5.6l2.6 2.6" />
                </svg>
              </button>
            </div>
            <div
              id={`contract-${contract.id}`}
              inert={!open}
              className={cn(
                'grid transition-[grid-template-rows,opacity] duration-300 ease-out-soft',
                open ? 'grid-rows-[1fr]' : 'grid-rows-[0fr] opacity-0',
              )}
            >
              <div className="overflow-hidden">
              <dl className="grid grid-cols-2 gap-x-4 text-sm sm:grid-cols-3">
                {details(contract, today, t, lang).map(([label, value]) => (
                  <div key={label} className="pb-4">
                    <dt className="text-ink-500">{label}</dt>
                    <dd className="font-medium text-ink-950">{value}</dd>
                  </div>
                ))}
              </dl>
              <div className="pb-2 text-sm font-semibold">
                <button type="button" onClick={() => onDelete(contract)} className="min-h-11 text-danger underline-offset-4 hover:underline">
                  {t.contracts.delete}
                </button>
              </div>
              </div>
            </div>
          </li>
        )
      })}
    </ul>
  )
}
