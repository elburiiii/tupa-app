import { useEffect, useState } from 'react'
import { Navigate, Outlet } from 'react-router'
import { Skeleton } from '../components/Skeleton'
import { useLanguage } from '../i18n/useLanguage'
import { isOnboarded } from '../lib/profile'
import { useAuth } from './context'

/** Sends new accounts to the first-run steps before anything else. */
export function RequireOnboarded() {
  const { session } = useAuth()
  const { t } = useLanguage()
  const [state, setState] = useState<'loading' | 'yes' | 'no' | 'error'>('loading')
  const userId = session?.user.id

  useEffect(() => {
    if (userId) isOnboarded(userId).then((done) => setState(done ? 'yes' : 'no'), () => setState('error'))
  }, [userId])

  if (state === 'loading') return <Skeleton />
  if (state === 'error') return <p role="alert" className="text-danger">{t.contracts.loadError}</p>
  if (state === 'no') return <Navigate to="/welcome" replace />
  return <Outlet />
}
