import { useState } from 'react'
import { useLanguage } from '../i18n/useLanguage'
import { cn } from '../lib/cn'
import { FREE_CONTRACT_LIMIT } from '../lib/config'
import { todayIso } from '../lib/deadlines'
import type { ContractCategory, ContractInput, ContractRow } from '../lib/types'
import { ContractForm } from './ContractForm'
import { ContractList } from './Dashboard'
import { LimitNotice } from './LimitNotice'
import { buttonClass, secondaryButtonClass } from './ui'

/** Order shown to the user. Loans are left out of the first steps on purpose. */
const CHOICES: ContractCategory[] = [
  'electricity', 'telecom', 'internet', 'streaming', 'gym', 'insurance', 'rent', 'subscription', 'other',
]

interface OnboardingProps {
  contracts: ContractRow[]
  onSave: (input: ContractInput) => Promise<void>
  onFinish: () => Promise<void>
}

/** First-run steps: pick what you have, fill in each one, check the list. */
export function Onboarding({ contracts, onSave, onFinish }: OnboardingProps) {
  const { t } = useLanguage()
  // Someone who closed the app halfway continues from the list.
  const [step, setStep] = useState<'pick' | 'fill' | 'review'>(contracts.length ? 'review' : 'pick')
  const [picked, setPicked] = useState<ContractCategory[]>([])
  const [index, setIndex] = useState(0)
  const [finishing, setFinishing] = useState(false)
  const [failed, setFailed] = useState(false)
  const atLimit = contracts.length >= FREE_CONTRACT_LIMIT

  function toggle(category: ContractCategory) {
    const next = picked.includes(category) ? picked.filter((c) => c !== category) : [...picked, category]
    setPicked(CHOICES.filter((c) => next.includes(c)))
  }

  function advance(savedCount: number) {
    window.scrollTo(0, 0)
    if (index + 1 < picked.length && savedCount < FREE_CONTRACT_LIMIT) setIndex(index + 1)
    else setStep('review')
  }

  function pickMore() {
    setPicked([])
    setIndex(0)
    setStep('pick')
  }

  async function finish() {
    setFinishing(true)
    setFailed(false)
    try {
      await onFinish()
    } catch {
      setFailed(true)
      setFinishing(false)
    }
  }

  const steps = ['pick', 'fill', 'review'] as const

  return (
    <section className="mx-auto max-w-2xl">
      <ol className="mb-8 grid grid-cols-3 gap-2">
        {steps.map((s, i) => (
          <li key={s} aria-current={s === step ? 'step' : undefined} className="text-xs font-medium">
            <span className={cn('mb-2 block h-1 rounded-full', i <= steps.indexOf(step) ? 'bg-accent' : 'bg-line-strong')} />
            <span className={s === step ? 'text-ink-950' : 'text-ink-500'}>{t.onboarding.steps[s]}</span>
          </li>
        ))}
      </ol>

      {step === 'pick' && (
        <>
          <h1 className="text-2xl font-bold text-ink-950">{t.onboarding.pickTitle}</h1>
          <p className="mt-2 text-sm text-ink-500">{t.onboarding.pickIntro}</p>
          <div className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-3">
            {CHOICES.map((category) => {
              const selected = picked.includes(category)
              return (
                <button
                  key={category}
                  type="button"
                  aria-pressed={selected}
                  onClick={() => toggle(category)}
                  className={cn(
                    'flex min-h-16 items-center justify-between gap-2 rounded-xl border px-4 py-3 text-left text-sm font-semibold',
                    selected ? 'border-accent bg-tint text-primary' : 'border-line-strong bg-surface text-ink-900 hover:border-ink-400',
                  )}
                >
                  {t.categories[category]}
                  <span
                    aria-hidden
                    className={cn(
                      'grid size-5 shrink-0 place-items-center rounded-full border text-xs',
                      selected ? 'border-accent bg-accent text-white' : 'border-line-strong',
                    )}
                  >
                    {selected && '✓'}
                  </span>
                </button>
              )
            })}
          </div>
          <div className="mt-8 flex flex-wrap gap-3">
            <button type="button" disabled={!picked.length} onClick={() => setStep('fill')} className={buttonClass}>
              {t.onboarding.next}
            </button>
            <button type="button" onClick={() => setStep('review')} className={secondaryButtonClass}>
              {t.onboarding.skipAll}
            </button>
          </div>
        </>
      )}

      {step === 'fill' && (
        <>
          <p className="text-sm font-medium text-accent">{t.onboarding.progress(index + 1, picked.length)}</p>
          <h1 className="mb-6 mt-1 text-2xl font-bold text-ink-950">{t.categories[picked[index]]}</h1>
          <ContractForm
            key={index}
            category={picked[index]}
            saveLabel={t.onboarding.saveNext}
            onSave={async (input) => {
              await onSave(input)
              advance(contracts.length + 1)
            }}
            actions={
              <button type="button" onClick={() => advance(contracts.length)} className={secondaryButtonClass}>
                {t.onboarding.skip}
              </button>
            }
          />
        </>
      )}

      {step === 'review' && (
        <>
          <h1 className="text-2xl font-bold text-ink-950">{t.onboarding.reviewTitle}</h1>
          <p className="mt-2 text-sm text-ink-500">{t.onboarding.reviewIntro}</p>
          {contracts.length > 0
            ? <ContractList contracts={contracts} today={todayIso()} />
            : <p className="mt-6 text-ink-500">{t.onboarding.none}</p>}
          {atLimit && <div className="mt-6"><LimitNotice /></div>}
          {failed && <p role="alert" className="mt-6 text-sm text-red-700">{t.onboarding.finishError}</p>}
          <div className="mt-8 flex flex-wrap gap-3">
            <button type="button" disabled={finishing} onClick={finish} className={buttonClass}>{t.onboarding.finish}</button>
            {!atLimit && (
              <button type="button" onClick={pickMore} className={secondaryButtonClass}>{t.onboarding.addMore}</button>
            )}
          </div>
        </>
      )}
    </section>
  )
}
