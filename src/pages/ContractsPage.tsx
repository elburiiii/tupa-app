import { useEffect, useState } from 'react'
import { Link, useNavigate } from 'react-router'
import { Dashboard } from '../components/Dashboard'
import { LimitNotice } from '../components/LimitNotice'
import { buttonClass, secondaryButtonClass } from '../components/ui'
import { Skeleton } from '../components/Skeleton'
import { useDeleteWithUndo } from '../components/useDeleteWithUndo'
import { useLanguage } from '../i18n/useLanguage'
import { FREE_CONTRACT_LIMIT } from '../lib/config'
import { deleteContract, listActiveContracts, restoreContract } from '../lib/contracts'
import { todayIso } from '../lib/deadlines'
import type { ContractRow } from '../lib/types'

/** The signed-in user's active contracts. */
export function ContractsPage() {
  const { t } = useLanguage()
  const [contracts, setContracts] = useState<ContractRow[] | null>(null)
  const [loadError, setLoadError] = useState(false)
  const navigate = useNavigate()
  const { onDelete, toast } = useDeleteWithUndo(setContracts, {
    remove: (contract) => deleteContract(contract.id),
    restore: restoreContract,
  })

  useEffect(() => {
    listActiveContracts().then(setContracts, () => setLoadError(true))
  }, [])

  if (loadError) return <p role="alert" className="text-danger">{t.contracts.loadError}</p>
  if (!contracts) return <Skeleton />

  const atLimit = contracts.length >= FREE_CONTRACT_LIMIT

  return (
    <>
    <Dashboard
      contracts={contracts}
      today={todayIso()}
      onEdit={(contract) => navigate(`/contracts/${contract.id}`)}
      onDelete={onDelete}
      actions={atLimit ? <LimitNotice /> : (
        // Phones have "Add" in the bottom menu.
        <div className={contracts.length > 0 ? 'flex gap-2 max-sm:hidden' : 'flex gap-2'}>
          <Link to="/contracts/new" className={buttonClass}>{t.contracts.addManually}</Link>
          <Link to="/upload" className={secondaryButtonClass}>{t.contracts.upload}</Link>
        </div>
      )}
    />
    {toast}
    </>
  )
}
