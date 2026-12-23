import { LANGUAGES } from '../i18n/context'
import { useLanguage } from '../i18n/useLanguage'
import { cn } from '../lib/cn'

/** Compact FI / EN toggle. */
export function LanguageSwitch() {
  const { lang, setLang, t } = useLanguage()
  return (
    <div role="group" aria-label={t.language.label} className="inline-flex rounded-full bg-ink-900/7 p-0.5">
      {LANGUAGES.map((code) => (
        <button
          key={code}
          type="button"
          lang={code}
          aria-pressed={lang === code}
          aria-label={t.language[code]}
          onClick={() => setLang(code)}
          className={cn(
            'h-8 min-w-9 rounded-full px-2.5 text-xs font-semibold uppercase transition-colors',
            lang === code ? 'bg-surface text-ink-950 shadow-raised dark:bg-tint-ring' : 'text-ink-500 hover:text-ink-950',
          )}
        >
          {code}
        </button>
      ))}
    </div>
  )
}
