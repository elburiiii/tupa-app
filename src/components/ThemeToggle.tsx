import { useEffect, useState } from 'react'
import { useLanguage } from '../i18n/useLanguage'
import { cn } from '../lib/cn'
import { applyTheme, currentTheme, followsSystem, type Theme } from '../lib/theme'

const icon = 'col-start-1 row-start-1 size-5 transition duration-300 ease-out-soft'
const hidden = 'scale-50 opacity-0 blur-xs'

/** Sun / moon button. Follows the system setting until the user picks a theme. */
export function ThemeToggle() {
  const { t } = useLanguage()
  const [theme, setTheme] = useState<Theme>(currentTheme)

  useEffect(() => {
    const media = window.matchMedia('(prefers-color-scheme: dark)')
    const onChange = (event: MediaQueryListEvent) => {
      if (!followsSystem()) return
      const next = event.matches ? 'dark' : 'light'
      applyTheme(next, { save: false })
      setTheme(next)
    }
    media.addEventListener('change', onChange)
    return () => media.removeEventListener('change', onChange)
  }, [])

  const isDark = theme === 'dark'
  const label = isDark ? t.theme.toLight : t.theme.toDark

  function toggle() {
    const next = isDark ? 'light' : 'dark'
    applyTheme(next, { save: true })
    setTheme(next)
  }

  return (
    <button
      type="button"
      onClick={toggle}
      aria-label={label}
      title={label}
      className="grid size-10 last:-mr-2.5 place-items-center rounded-full text-ink-500 transition active:scale-90 hover:text-ink-950"
    >
      <svg viewBox="0 0 20 20" aria-hidden className={cn(icon, isDark && hidden)} fill="currentColor">
        <path d="M16.6 12.3A7 7 0 0 1 7.7 3.4a7 7 0 1 0 8.9 8.9Z" />
      </svg>
      <svg viewBox="0 0 20 20" aria-hidden className={cn(icon, !isDark && hidden)} fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round">
        <circle cx="10" cy="10" r="3.2" fill="currentColor" stroke="none" />
        <path d="M10 2.8v1.4M10 15.8v1.4M2.8 10h1.4M15.8 10h1.4M4.9 4.9l1 1M14.1 14.1l1 1M4.9 15.1l1-1M14.1 5.9l1-1" />
      </svg>
    </button>
  )
}
