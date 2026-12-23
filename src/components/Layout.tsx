import { useEffect } from 'react'
import { Link, Outlet, useLocation } from 'react-router'
import { useLanguage } from '../i18n/useLanguage'
import { cn } from '../lib/cn'
import { supabase } from '../lib/supabase'
import { Header } from './Header'
import { TabBar } from './TabBar'

/** Header, page column and, on phones, the bottom menu for signed-in pages. */
export function Layout({ tabs = false }: { tabs?: boolean }) {
  const { t } = useLanguage()
  const { pathname } = useLocation()

  useEffect(() => {
    window.scrollTo(0, 0)
  }, [pathname])

  return (
    <div className="min-h-screen">
      <Header logo={<Link to="/">{t.appName}</Link>} hasTabBar={tabs}>
        <button
          type="button"
          onClick={() => supabase.auth.signOut()}
          className="ml-1 min-h-10 whitespace-nowrap text-sm font-medium text-ink-500 hover:text-ink-950"
        >
          {t.nav.signOut}
        </button>
      </Header>
      <main className={cn('mx-auto max-w-3xl px-4 pt-6 sm:px-6 sm:pb-20', tabs ? 'pb-36 max-sm:pt-0' : 'pb-20')}>
        <Outlet />
      </main>
      {tabs && <TabBar />}
    </div>
  )
}
