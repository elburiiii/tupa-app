import { StrictMode, useState } from 'react'
import { createRoot } from 'react-dom/client'
import { MemoryRouter, Route, Routes, useNavigate } from 'react-router'
import '@fontsource-variable/inter'
import './index.css'
import { ContractForm } from './components/ContractForm'
import { Dashboard } from './components/Dashboard'
import { Header } from './components/Header'
import { Onboarding } from './components/Onboarding'
import { Settings } from './components/Settings'
import { TabBar } from './components/TabBar'
import { LanguageProvider } from './i18n/LanguageProvider'
import { useLanguage } from './i18n/useLanguage'
import { addDays, todayIso } from './lib/deadlines'
import type { ContractInput, ContractRow } from './lib/types'

// The first-run steps, dashboard and menu without sign-in or a database.
// What you type stays in this browser tab and is gone on reload.
function Preview() {
  const { t } = useLanguage()
  const navigate = useNavigate()
  const [contracts, setContracts] = useState<ContractRow[]>([])
  const [done, setDone] = useState(false)
  const today = todayIso()

  async function save(input: ContractInput) {
    const { term_type, end_date, notice_period_days } = input
    setContracts((prev) => [...prev, {
      ...input,
      id: String(prev.length), user_id: 'demo', document_id: null, status: 'active', created_at: today,
      // Same rule as the database trigger.
      notice_deadline: term_type !== 'open_ended' && end_date && notice_period_days != null
        ? addDays(end_date, -notice_period_days)
        : null,
    }])
  }

  function restart() {
    setContracts([])
    setDone(false)
    navigate('/')
  }

  return (
    <div className="min-h-screen">
      <Header logo={t.appName} hasTabBar={done} />
      <main className="mx-auto max-w-3xl px-4 pb-36 sm:px-6">
        <p className="mb-6 rounded-lg bg-tint p-3 text-sm text-ink-700">{t.dashboard.example}</p>
        {done ? (
          <Routes>
            <Route path="/contracts/new" element={<ContractForm onSave={async (input) => { await save(input); navigate('/') }} />} />
            <Route path="/settings" element={<Settings onSignOut={restart} />} />
            <Route path="*" element={<Dashboard contracts={contracts} today={today} />} />
          </Routes>
        ) : (
          <Onboarding contracts={contracts} onSave={save} onFinish={async () => setDone(true)} />
        )}
      </main>
      {done && <TabBar />}
    </div>
  )
}

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <LanguageProvider>
      <MemoryRouter>
        <Preview />
      </MemoryRouter>
    </LanguageProvider>
  </StrictMode>,
)
