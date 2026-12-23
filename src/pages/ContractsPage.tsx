import { useEffect, useState } from 'react'
import { Link } from 'react-router'
import { Dashboard } from '../components/Dashboard'
import { LimitNotice } from '../components/LimitNotice'
import { buttonClass, secondaryButtonClass } from '../components/ui'
import { useLanguage } from '../i18n/useLanguage'
import { FREE_CONTRACT_LIMIT } from '../lib/config'
import { todayIso } from '../lib/deadlines'
import { supabase } from '../lib/supabase'
import type { ContractRow } from '../lib/types'

/** The signed-in user's active contracts. */
export function ContractsPage() {
  const { t } = useLanguage()
  const [contracts, setContracts] = useState<ContractRow[] | null>(null)
  const [loadError, setLoadError] = useState(false)

  useEffect(() => {
    supabase
      .from('contracts')
      .select('*')
      .eq('status', 'active')
      .then(({ data, error }) => {
        if (error) return setLoadError(true)
        setContracts(data as ContractRow[])
      })
  }, [])

  if (loadError) return <p role="alert" className="text-red-700">{t.contracts.loadError}</p>
  if (!contracts) return <p className="text-ink-500">{t.loading}</p>

  const atLimit = contracts.length >= FREE_CONTRACT_LIMIT

  return (
    <section className="mx-auto max-w-3xl">
      <div className="flex items-center justify-between gap-4">
        <h1 className="text-2xl font-bold text-ink-950">{t.contracts.title}</h1>
        {!atLimit && (
          <div className="flex gap-2">
            <Link to="/contracts/new" className={secondaryButtonClass}>{t.contracts.addManually}</Link>
            <Link to="/upload" className={buttonClass}>{t.contracts.upload}</Link>
          </div>
        )}
      </div>

      {atLimit && <div className="mt-6"><LimitNotice /></div>}

      <Dashboard contracts={contracts} today={todayIso()} />
    </section>
  )
}
