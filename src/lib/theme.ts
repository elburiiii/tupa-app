export type Theme = 'light' | 'dark'

const STORAGE_KEY = 'tupa:theme'
const THEME_COLORS: Record<Theme, string> = { light: '#f7f6f2', dark: '#0b1018' }

export function currentTheme(): Theme {
  return document.documentElement.classList.contains('dark') ? 'dark' : 'light'
}

/** True when the visitor hasn't picked a theme, so the site follows their system setting. */
export function followsSystem(): boolean {
  try {
    return localStorage.getItem(STORAGE_KEY) === null
  } catch {
    return true
  }
}

export function applyTheme(theme: Theme, { save }: { save: boolean }) {
  document.documentElement.classList.toggle('dark', theme === 'dark')
  document.querySelector('meta[name="theme-color"]')?.setAttribute('content', THEME_COLORS[theme])
  if (!save) return
  try {
    localStorage.setItem(STORAGE_KEY, theme)
  } catch {
    // Ignore storage errors.
  }
}
