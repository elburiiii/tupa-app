import { useEffect, useState } from 'react'
import { useNavigate, useParams } from 'react-router'
import { ContractForm } from '../components/ContractForm'
import { Skeleton } from '../components/Skeleton'
import { secondaryButtonClass } from '../components/ui'
import { useLanguage } from '../i18n/useLanguage'
import { getContract, updateContract } from '../lib/contracts'
import type { ContractRow } from '../lib/types'

export function EditContractPage() {
  const { id = '' } = useParams()
  const { t } = useLanguage()
  const navigate = useNavigate()
  const [contract, setContract] = useState<ContractRow | null>(null)
  const [loadError, setLoadError] = useState(false)

  useEffect(() => {
    getContract(id).then(setContract, () => setLoadError(true))
  }, [id])

  if (loadError) return <p role="alert" className="text-danger">{t.contracts.loadError}</p>
  if (!contract) return <Skeleton />

  return (
    <section>
      <h1 className="mb-6 text-2xl font-bold text-ink-950">{contract.provider_name}</h1>
      <ContractForm
        initial={contract}
        onSave={async (input) => {
          await updateContract(id, input)
          navigate('/')
        }}
        actions={<button type="button" onClick={() => navigate('/')} className={secondaryButtonClass}>{t.form.cancel}</button>}
      />
    </section>
  )
}
