import { StrictMode, useState } from 'react'
import { createRoot } from 'react-dom/client'
import { MemoryRouter, Route, Routes, useNavigate, useParams } from 'react-router'
import '@fontsource-variable/inter'
import './index.css'
import { ContractForm } from './components/ContractForm'
import { Dashboard } from './components/Dashboard'
import { Header } from './components/Header'
import { Onboarding } from './components/Onboarding'
import { Settings } from './components/Settings'
import { TabBar } from './components/TabBar'
import { useDeleteWithUndo } from './components/useDeleteWithUndo'
import { LanguageProvider } from './i18n/LanguageProvider'
import { useLanguage } from './i18n/useLanguage'
import { addDays, todayIso } from './lib/deadlines'
import type { ContractInput, ContractRow } from './lib/types'

/** Adds what the database would, with the same deadline rule as its trigger. */
function toRow(id: string, input: ContractInput): ContractRow {
  const { term_type, end_date, notice_period_days } = input
  return {
    ...input,
    id, user_id: 'demo', document_id: null, status: 'active', created_at: todayIso(),
    notice_deadline: term_type !== 'open_ended' && end_date && notice_period_days != null
      ? addDays(end_date, -notice_period_days)
      : null,
  }
}

function EditPreview({ contracts, onUpdate }: { contracts: ContractRow[]; onUpdate: (id: string, input: ContractInput) => Promise<void> }) {
  const { id = '' } = useParams()
  const navigate = useNavigate()
  const contract = contracts.find((c) => c.id === id)
  if (!contract) return null
  return <ContractForm initial={contract} onSave={async (input) => { await onUpdate(id, input); navigate('/') }} />
}

// The first-run steps, dashboard and menu without sign-in or a database.
// What you type stays in this browser tab and is gone on reload.
function Preview() {
  const { t } = useLanguage()
  const navigate = useNavigate()
  const [contracts, setContracts] = useState<ContractRow[]>([])
  const [done, setDone] = useState(false)
  const today = todayIso()

  const { onDelete, toast } = useDeleteWithUndo(setContracts, { remove: async () => {}, restore: async () => {} })

  async function save(input: ContractInput) {
    setContracts((prev) => [...prev, toRow(String(Date.now()), input)])
  }
  async function update(id: string, input: ContractInput) {
    setContracts((prev) => prev.map((c) => (c.id === id ? toRow(id, input) : c)))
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
            <Route path="/contracts/:id" element={<EditPreview contracts={contracts} onUpdate={update} />} />
            <Route path="/settings" element={<Settings onSignOut={restart} />} />
            <Route path="*" element={<Dashboard contracts={contracts} today={today} onEdit={(c) => navigate(`/contracts/${c.id}`)} onDelete={onDelete} />} />
          </Routes>
        ) : (
          <Onboarding contracts={contracts} onSave={save} onUpdate={update} onDelete={onDelete} onFinish={async () => setDone(true)} />
        )}
      </main>
      {toast}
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
