import { useLanguage } from '../i18n/useLanguage'

/** Stands in for a page while its data loads. Same shape, so nothing jumps when it arrives. */
export function Skeleton() {
  const { t } = useLanguage()
  const block = 'rounded-md bg-ink-900/8'
  return (
    <div role="status" aria-label={t.loading} className="late">
      <div className={`${block} h-8 w-48`} />
      <div className={`${block} mt-10 h-7 w-32`} />
      <div className={`${block} mt-3 h-5 w-4/5`} />
      <div className={`${block} mt-8 h-14`} />
      {[0, 1, 2].map((row) => <div key={row} className={`${block} mt-6 h-11`} />)}
    </div>
  )
}
