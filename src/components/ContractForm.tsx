import { useState, type FormEvent, type ReactNode } from 'react'
import { formatEuro, type Language } from '../i18n/context'
import { useLanguage } from '../i18n/useLanguage'
import { perMonth } from '../lib/summary'
import {
  BILLING_INTERVALS, CATEGORIES, PRICE_TYPES, TERM_TYPES,
  type BillingInterval, type ContractCategory, type ContractInput, type PriceType, type TermType,
} from '../lib/types'
import { Choice } from './Choice'
import { buttonClass, inputClass, labelClass } from './ui'

const DECIMAL_PATTERN = '\\d+([.,]\\d{1,3})?'

/** "3,90" → 3.9; empty or unfinished → null. */
function parseDecimal(value: string): number | null {
  const number = Number(value.trim().replace(',', '.'))
  return value.trim() && Number.isFinite(number) ? number : null
}

/** 3.9 → "3,90" in Finnish, "3.90" in English. */
function toField(value: number | null | undefined, lang: Language): string {
  if (value == null) return ''
  const text = Number.isInteger(value) ? String(value) : value.toFixed(3).replace(/(\.\d\d)0$/, '$1')
  return lang === 'fi' ? text.replace('.', ',') : text
}

interface ContractFormProps {
  /** An existing contract to change. */
  initial?: ContractInput
  /** Fixes the category and hides its field. */
  category?: ContractCategory
  onSave: (input: ContractInput) => Promise<void>
  saveLabel?: string
  /** Shown above the fields, e.g. a document picker. */
  before?: ReactNode
  /** Shown next to the save button. */
  actions?: ReactNode
}

/** The contract fields. Knows nothing about the database, so the preview can use it too. */
export function ContractForm({ initial, category: fixedCategory, onSave, saveLabel, before, actions }: ContractFormProps) {
  const { t, lang } = useLanguage()
  const [saving, setSaving] = useState(false)
  const [failed, setFailed] = useState(false)
  const [form, setForm] = useState({
    provider: initial?.provider_name ?? '',
    category: initial?.category ?? fixedCategory ?? ('electricity' as ContractCategory),
    electricityPrice: (initial?.category === 'electricity' ? initial.price_type : 'spot') as PriceType,
    price: toField(initial?.price_amount, lang),
    margin: toField(initial?.spot_margin_cents_kwh, lang),
    interval: initial?.billing_interval_months ?? (1 as BillingInterval),
    hasCampaign: initial?.campaign_end_date != null,
    campaignEnd: initial?.campaign_end_date ?? '',
    priceAfter: toField(initial?.price_after_amount, lang),
    termType: initial?.term_type ?? ('open_ended' as TermType),
    endDate: initial?.end_date ?? '',
    noticeDays: initial?.notice_period_days?.toString() ?? '',
  })

  function update<K extends keyof typeof form>(key: K, value: (typeof form)[K]) {
    setForm((prev) => ({ ...prev, [key]: value }))
  }

  const isElectricity = form.category === 'electricity'
  const priceType: PriceType = isElectricity ? form.electricityPrice : 'fixed'
  const isSpot = priceType === 'spot'
  const hasEnd = form.termType !== 'open_ended'
  const price = parseDecimal(form.price)
  const showPerMonth = !isSpot && price != null && form.interval > 1

  async function handleSubmit(event: FormEvent) {
    event.preventDefault()
    setSaving(true)
    setFailed(false)
    try {
      await onSave({
        provider_name: form.provider.trim(),
        category: form.category,
        price_type: priceType,
        spot_margin_cents_kwh: isSpot ? parseDecimal(form.margin) : null,
        price_amount: price,
        billing_interval_months: form.interval,
        campaign_end_date: form.hasCampaign ? form.campaignEnd : null,
        price_after_amount: form.hasCampaign ? parseDecimal(form.priceAfter) : null,
        term_type: form.termType,
        end_date: hasEnd ? form.endDate || null : null,
        notice_period_days: form.noticeDays ? Number(form.noticeDays) : null,
      })
    } catch {
      setFailed(true)
      setSaving(false)
    }
  }

  const optional = <span className="font-normal text-ink-500">{t.form.optional}</span>

  return (
    <form onSubmit={handleSubmit} className="space-y-5">
      {before}

      <div className="grid gap-5 sm:grid-cols-2">
        <label className={`${labelClass} ${fixedCategory ? 'sm:col-span-2' : ''}`}>
          {t.form.provider}
          <input required value={form.provider} onChange={(e) => update('provider', e.target.value)} className={inputClass} />
        </label>
        {!fixedCategory && (
          <label className={labelClass}>
            {t.form.category}
            <select value={form.category} onChange={(e) => update('category', e.target.value as ContractCategory)} className={inputClass}>
              {CATEGORIES.map((c) => <option key={c} value={c}>{t.categories[c]}</option>)}
            </select>
          </label>
        )}
      </div>

      {isElectricity && (
        <Choice
          legend={t.form.priceType}
          name="priceType"
          options={PRICE_TYPES.map((value) => ({ value, label: t.priceChoices[value] }))}
          value={form.electricityPrice}
          onChange={(value) => update('electricityPrice', value)}
        />
      )}

      <div className="grid items-start gap-5 sm:grid-cols-2">
        {isSpot && (
          <label className={labelClass}>
            {t.form.spotMargin}
            <input
              required inputMode="decimal" pattern={DECIMAL_PATTERN} title={t.form.numberFormat}
              value={form.margin} onChange={(e) => update('margin', e.target.value)} className={inputClass}
            />
          </label>
        )}
        <label className={labelClass}>
          {isSpot ? t.form.monthlyFee : isElectricity ? t.form.averageBill : t.form.price}
          <input
            required inputMode="decimal" pattern={DECIMAL_PATTERN} title={t.form.numberFormat}
            value={form.price} onChange={(e) => update('price', e.target.value)} className={inputClass}
          />
          {showPerMonth && (
            <span className="mt-1 block text-xs font-normal text-ink-500">
              {t.form.perMonth(formatEuro(perMonth(price, { price_type: priceType, billing_interval_months: form.interval }), lang))}
            </span>
          )}
        </label>
        <label className={labelClass}>
          {t.form.interval}
          <select
            value={form.interval}
            onChange={(e) => update('interval', Number(e.target.value) as BillingInterval)}
            className={inputClass}
          >
            {BILLING_INTERVALS.map((months) => <option key={months} value={months}>{t.intervalOptions[months]}</option>)}
          </select>
        </label>
      </div>

      <div className="rounded-lg border border-line-strong p-4">
        <label className="flex cursor-pointer items-center gap-3 text-sm font-medium text-ink-700">
          <input
            type="checkbox"
            checked={form.hasCampaign}
            onChange={(e) => update('hasCampaign', e.target.checked)}
            className="size-4 accent-accent"
          />
          {t.form.hasCampaign}
        </label>
        {form.hasCampaign && (
          <div className="appear mt-4 grid items-start gap-5 sm:grid-cols-2">
            <label className={labelClass}>
              {t.form.campaignEnd}
              <input type="date" required value={form.campaignEnd} onChange={(e) => update('campaignEnd', e.target.value)} className={inputClass} />
            </label>
            <label className={labelClass}>
              {isSpot ? t.form.monthlyFeeAfter : t.form.priceAfter}
              <input
                inputMode="decimal" pattern={DECIMAL_PATTERN} title={t.form.numberFormat}
                value={form.priceAfter} onChange={(e) => update('priceAfter', e.target.value)} className={inputClass}
              />
            </label>
          </div>
        )}
      </div>

      <Choice
        legend={t.form.termType}
        name="termType"
        options={TERM_TYPES.map((value) => ({ value, label: t.termChoices[value] }))}
        value={form.termType}
        onChange={(value) => update('termType', value)}
      />

      <div className="grid items-start gap-5 sm:grid-cols-2">
        {hasEnd && (
          <label className={labelClass}>
            {form.termType === 'auto_renewing' ? t.form.renewalDate : t.form.endDate} {optional}
            <input type="date" value={form.endDate} onChange={(e) => update('endDate', e.target.value)} className={inputClass} />
          </label>
        )}
        <label className={labelClass}>
          {t.form.noticePeriod} {optional}
          <input
            type="number" min={0} max={3650} step={1}
            value={form.noticeDays} onChange={(e) => update('noticeDays', e.target.value)} className={inputClass}
          />
        </label>
      </div>

      {failed && <p role="alert" className="text-sm font-medium text-danger">{t.form.error}</p>}
      <div className="flex flex-wrap items-center gap-x-7 gap-y-3">
        <button type="submit" disabled={saving} aria-busy={saving} className={buttonClass}>
          {saving ? t.form.saving : saveLabel ?? t.form.save}
        </button>
        {actions}
      </div>
    </form>
  )
}
