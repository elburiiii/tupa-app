import { monthNames } from '../i18n/context'
import { useLanguage } from '../i18n/useLanguage'
import { cn } from '../lib/cn'
import { daysBetween } from '../lib/deadlines'
import { ACT_SOON_DAYS } from '../lib/summary'

const YEAR = 365

interface YearLineProps {
  marks: { id: string; date: string }[]
  today: string
  /** The contract being looked at in the list; its mark stands out. */
  activeId: string | null
}

/** The first day of each of the next twelve months. */
function monthStarts(today: string): string[] {
  const [year, month] = today.split('-').map(Number)
  return Array.from({ length: 12 }, (_, i) => new Date(Date.UTC(year, month + i, 1)).toISOString().slice(0, 10))
}

/**
 * The coming year with a notch for every deadline, starting from today.
 * Decorative for screen readers: the list below has the same dates in words.
 */
export function YearLine({ marks, today, activeId }: YearLineProps) {
  const { lang } = useLanguage()
  const position = (date: string) => `${(daysBetween(today, date) / YEAR) * 100}%`
  const visible = marks.filter(({ date }) => date >= today && daysBetween(today, date) <= YEAR)
  if (!visible.length) return null

  return (
    <div aria-hidden className="mt-8 select-none">
      <div className="relative h-12 border-b border-line-strong">
        {/* The next 30 days */}
        <div
          className="absolute inset-y-0 left-0 rounded-tl-md bg-linear-to-r from-lamp/55 via-lamp/40 via-60% to-transparent dark:from-lamp/30 dark:via-lamp/18"
          style={{ width: `${(ACT_SOON_DAYS / YEAR) * 145}%` }}
        />
        {visible.map(({ id, date }) => {
          const soon = daysBetween(today, date) <= ACT_SOON_DAYS
          return (
            <span
              key={id}
              className={cn(
                'absolute bottom-0 h-10 w-[3px] origin-bottom rounded-t-full transition duration-200 ease-out-soft',
                soon ? 'bg-ink-950' : 'bg-accent',
                activeId === id ? 'scale-y-115' : 'scale-y-75',
                activeId && activeId !== id && 'opacity-30',
              )}
              style={{ left: position(date) }}
            />
          )
        })}
      </div>
      <div className="relative mt-1.5 h-5 overflow-hidden text-xs text-ink-500">
        {monthStarts(today).map((date) => {
          const { short, letter } = monthNames(date, lang)
          return (
            <span key={date} className="absolute" style={{ left: position(date) }}>
              <span className="sm:hidden">{letter}</span>
              <span className="hidden sm:inline">{short}</span>
            </span>
          )
        })}
      </div>
    </div>
  )
}
