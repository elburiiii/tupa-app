import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import '@fontsource-variable/inter'
import './index.css'
import { Dashboard } from './components/Dashboard'
import { LanguageSwitch } from './components/LanguageSwitch'
import { LanguageProvider } from './i18n/LanguageProvider'
import { useLanguage } from './i18n/useLanguage'
import { todayIso } from './lib/deadlines'
import { addDays } from './lib/summary'
import type { ContractRow } from './lib/types'

// Preview with made-up data: no sign-in and no database. Dates move with today.
const today = todayIso()

function example(
  provider_name: string,
  category: ContractRow['category'],
  endsIn: number | null,
  notice: number,
  price: number,
  after: number | null,
): ContractRow {
  const end = endsIn == null ? null : addDays(today, endsIn)
  return {
    id: provider_name, user_id: 'demo', document_id: null, provider_name, category,
    price_type: 'fixed', spot_margin_cents_kwh: null,
    price_amount: price, price_after_amount: after, price_period: 'month',
    term_type: end ? 'fixed_term' : 'open_ended',
    end_date: end, notice_period_days: notice,
    notice_deadline: end && addDays(end, -notice),
    status: 'active', created_at: today,
  }
}

const CONTRACTS = [
  example('Example Mobile', 'telecom', 28, 14, 19.9, 29.9),
  example('Example Audiobooks', 'streaming', 9, 1, 0, 16.99),
  example('Example Power', 'electricity', 98, 14, 42, 55),
  example('Example Gym', 'gym', null, 30, 34.9, null),
]

function Preview() {
  const { t } = useLanguage()
  return (
    <div className="min-h-screen">
      <header className="border-b border-line bg-surface">
        <div className="mx-auto flex max-w-3xl items-center justify-between px-4 py-3">
          <span className="font-bold text-primary">{t.appName}</span>
          <LanguageSwitch />
        </div>
      </header>
      <main className="mx-auto max-w-3xl px-4 py-8">
        <p className="mb-6 rounded-lg bg-tint p-3 text-sm text-ink-700">{t.dashboard.example}</p>
        <h1 className="text-2xl font-bold text-ink-950">{t.contracts.title}</h1>
        <Dashboard contracts={CONTRACTS} today={today} />
      </main>
    </div>
  )
}

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <LanguageProvider>
      <Preview />
    </LanguageProvider>
  </StrictMode>,
)
