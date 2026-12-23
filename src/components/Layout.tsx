import { Link, Outlet } from 'react-router'
import { useLanguage } from '../i18n/useLanguage'
import { supabase } from '../lib/supabase'
import { Header } from './Header'

/** Header and page column for signed-in pages. The header lines up with the content. */
export function Layout() {
  const { t } = useLanguage()
  return (
    <div className="min-h-screen">
      <Header logo={<Link to="/">{t.appName}</Link>}>
        <button
          type="button"
          onClick={() => supabase.auth.signOut()}
          className="ml-1 min-h-10 whitespace-nowrap text-sm font-medium text-ink-500 hover:text-ink-950"
        >
          {t.nav.signOut}
        </button>
      </Header>
      <main className="mx-auto max-w-3xl px-4 pb-20 pt-6 sm:px-6">
        <Outlet />
      </main>
    </div>
  )
}
