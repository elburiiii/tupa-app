import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router'
import { useAuth } from '../auth/context'
import { Onboarding } from '../components/Onboarding'
import { useLanguage } from '../i18n/useLanguage'
import { createContract, listActiveContracts } from '../lib/contracts'
import { markOnboarded } from '../lib/profile'
import type { ContractRow } from '../lib/types'

/** First-run steps for a new account. Each contract is saved as soon as it is filled in. */
export function WelcomePage() {
  const { session } = useAuth()
  const { t } = useLanguage()
  const navigate = useNavigate()
  const [contracts, setContracts] = useState<ContractRow[] | null>(null)
  const [loadError, setLoadError] = useState(false)

  useEffect(() => {
    listActiveContracts().then(setContracts, () => setLoadError(true))
  }, [])

  if (loadError) return <p role="alert" className="text-red-700">{t.contracts.loadError}</p>
  if (!contracts || !session) return <p className="text-ink-500">{t.loading}</p>

  const userId = session.user.id
  return (
    <Onboarding
      contracts={contracts}
      onSave={async (input) => {
        const saved = await createContract(userId, input)
        setContracts((prev) => [...(prev ?? []), saved])
      }}
      onFinish={async () => {
        await markOnboarded(userId)
        navigate('/', { replace: true })
      }}
    />
  )
}
