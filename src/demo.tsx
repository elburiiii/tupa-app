import { StrictMode, useState } from 'react'
import { createRoot } from 'react-dom/client'
import '@fontsource-variable/inter'
import './index.css'
import { Dashboard } from './components/Dashboard'
import { LanguageSwitch } from './components/LanguageSwitch'
import { Onboarding } from './components/Onboarding'
import { LanguageProvider } from './i18n/LanguageProvider'
import { useLanguage } from './i18n/useLanguage'
import { addDays, todayIso } from './lib/deadlines'
import type { ContractRow } from './lib/types'

// The first-run steps and dashboard without sign-in or a database.
// What you type stays in this browser tab and is gone on reload.
function Preview() {
  const { t } = useLanguage()
  const [contracts, setContracts] = useState<ContractRow[]>([])
  const [done, setDone] = useState(false)
  const today = todayIso()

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
        {done ? (
          <>
            <h1 className="text-2xl font-bold text-ink-950">{t.contracts.title}</h1>
            <Dashboard contracts={contracts} today={today} />
          </>
        ) : (
          <Onboarding
            contracts={contracts}
            onSave={async (input) => {
              const { term_type, end_date, notice_period_days } = input
              setContracts((prev) => [...prev, {
                ...input,
                id: crypto.randomUUID(), user_id: 'demo', document_id: null, status: 'active', created_at: today,
                // Same rule as the database trigger.
                notice_deadline: term_type !== 'open_ended' && end_date && notice_period_days != null
                  ? addDays(end_date, -notice_period_days)
                  : null,
              }])
            }}
            onFinish={async () => setDone(true)}
          />
        )}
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
