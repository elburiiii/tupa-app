import { formatDate, formatEuro, formatNumber, type Language } from '../i18n/context'
import type { Dictionary } from '../i18n/en'
import { useLanguage } from '../i18n/useLanguage'
import { byNextDeadline, nextDeadline } from '../lib/deadlines'
import { summarize } from '../lib/summary'
import type { ContractRow } from '../lib/types'

/** Price line for the list, e.g. "Spot price 0.49 c/kWh + €3.90/month" or "€29.90 per month". */
function priceText(contract: ContractRow, t: Dictionary, lang: Language): string | null {
  const amount = contract.price_amount != null ? formatEuro(contract.price_amount, lang) : null
  if (contract.price_type === 'spot' && contract.spot_margin_cents_kwh != null) {
    return t.spotPrice(formatNumber(contract.spot_margin_cents_kwh, lang), amount)
  }
  const parts = [
    contract.price_type === 'variable' ? t.priceTypes.variable : null,
    amount,
    amount && contract.price_period ? t.pricePeriods[contract.price_period] : null,
    contract.price_after_amount != null
      ? t.dashboard.then(formatEuro(contract.price_after_amount, lang))
      : null,
  ]
  return parts.filter(Boolean).join(' ') || null
}

function Stat({ label, value, note }: { label: string; value: string; note?: string }) {
  return (
    <div className="rounded-xl border border-line bg-surface p-4">
      <p className="text-sm text-ink-500">{label}</p>
      <p className="mt-1 text-2xl font-bold text-ink-950">{value}</p>
      {note && <p className="mt-1 text-xs text-ink-500">{note}</p>}
    </div>
  )
}

/** Summary figures and the contract list, sorted by the next date to act by. */
export function Dashboard({ contracts: unsorted, today }: { contracts: ContractRow[]; today: string }) {
  const { t, lang } = useLanguage()
  const contracts = [...unsorted].sort(byNextDeadline)
  const summary = summarize(contracts, today)

  return (
    <>
      <div className="mt-6 grid gap-3 sm:grid-cols-3">
        <Stat label={t.dashboard.actSoon} value={String(summary.actSoon)} />
        <Stat
          label={t.dashboard.monthly}
          value={formatEuro(summary.monthly, lang)}
          note={summary.hasSpot ? t.dashboard.spotNote : undefined}
        />
        <Stat label={t.dashboard.extra} value={formatEuro(summary.extraPerYear, lang)} />
      </div>

      {contracts.length === 0 ? (
        <p className="mt-6 text-ink-500">{t.contracts.empty}</p>
      ) : (
        <ul className="mt-6 divide-y divide-line rounded-xl border border-line bg-surface">
          {contracts.map((contract) => {
            const deadline = nextDeadline(contract)
            const passed = deadline !== null && deadline < today
            const price = priceText(contract, t, lang)
            return (
              <li key={contract.id} className="flex flex-wrap items-center justify-between gap-2 p-4">
                <div>
                  <p className="font-semibold text-ink-950">{contract.provider_name}</p>
                  <p className="text-sm text-ink-500">
                    {t.categories[contract.category]} · {t.termTypes[contract.term_type]}
                    {price && ` · ${price}`}
                  </p>
                </div>
                <div className="text-right text-sm">
                  {deadline ? (
                    <>
                      <p className="text-ink-500">{t.contracts.nextDeadline}</p>
                      <p className={passed ? 'font-semibold text-red-700' : 'font-semibold text-ink-950'}>
                        {formatDate(deadline, lang)}{passed && ` · ${t.contracts.overdue}`}
                      </p>
                    </>
                  ) : (
                    <p className="text-ink-500">
                      {contract.term_type === 'open_ended'
                        ? t.contracts.cancelAnytime(contract.notice_period_days)
                        : t.contracts.noDeadline}
                    </p>
                  )}
                </div>
              </li>
            )
          })}
        </ul>
      )}
    </>
  )
}
