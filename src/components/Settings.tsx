import { LANGUAGES } from '../i18n/context'
import { useLanguage } from '../i18n/useLanguage'
import { applyTheme, useTheme } from '../lib/theme'
import { Choice } from './Choice'
import { secondaryButtonClass } from './ui'

/** What the header holds on a computer: language, theme and signing out. */
export function Settings({ onSignOut }: { onSignOut: () => void }) {
  const { t, lang, setLang } = useLanguage()
  const theme = useTheme()
  return (
    <section className="appear max-w-sm space-y-6">
      <h1 className="mt-6 text-3xl font-bold text-ink-950">{t.tabs.settings}</h1>
      <Choice
        legend={t.language.label}
        name="language"
        options={LANGUAGES.map((value) => ({ value, label: t.language[value] }))}
        value={lang}
        onChange={setLang}
      />
      <Choice
        legend={t.theme.label}
        name="theme"
        options={(['light', 'dark'] as const).map((value) => ({ value, label: t.theme[value] }))}
        value={theme}
        onChange={(value) => applyTheme(value, { save: true })}
      />
      <button type="button" onClick={onSignOut} className={secondaryButtonClass}>{t.nav.signOut}</button>
    </section>
  )
}
