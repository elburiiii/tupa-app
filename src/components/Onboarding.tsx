import { useState, type CSSProperties } from 'react'
import { useLanguage } from '../i18n/useLanguage'
import { cn } from '../lib/cn'
import { FREE_CONTRACT_LIMIT } from '../lib/config'
import { todayIso } from '../lib/deadlines'
import type { ContractCategory, ContractInput, ContractRow } from '../lib/types'
import { ContractForm } from './ContractForm'
import { ContractList } from './ContractList'
import { LimitNotice } from './LimitNotice'
import { buttonClass, linkClass, quietButtonClass, secondaryButtonClass } from './ui'

/** Order shown to the user. Loans are left out of the first steps on purpose. */
const CHOICES: ContractCategory[] = [
  'electricity', 'telecom', 'internet', 'streaming', 'gym', 'insurance', 'rent', 'subscription', 'other',
]

interface OnboardingProps {
  contracts: ContractRow[]
  onSave: (input: ContractInput) => Promise<void>
  onUpdate: (id: string, input: ContractInput) => Promise<void>
  onDelete: (contract: ContractRow) => void
  onFinish: () => Promise<void>
}

/** First-run steps: pick what you have, fill in each one, check the list. */
export function Onboarding({ contracts, onSave, onUpdate, onDelete, onFinish }: OnboardingProps) {
  const { t } = useLanguage()
  // Someone who closed the app halfway continues from the list.
  const [step, setStep] = useState<'pick' | 'fill' | 'review'>(contracts.length ? 'review' : 'pick')
  const [picked, setPicked] = useState<ContractCategory[]>([])
  const [index, setIndex] = useState(0)
  const [editing, setEditing] = useState<ContractRow | null>(null)
  const [direction, setDirection] = useState<1 | -1>(1)
  const [finishing, setFinishing] = useState(false)
  const [failed, setFailed] = useState(false)
  const atLimit = contracts.length >= FREE_CONTRACT_LIMIT

  function toggle(category: ContractCategory) {
    const next = picked.includes(category) ? picked.filter((c) => c !== category) : [...picked, category]
    setPicked(CHOICES.filter((c) => next.includes(c)))
  }

  function advance(savedCount: number) {
    window.scrollTo(0, 0)
    setDirection(1)
    if (index + 1 < picked.length && savedCount < FREE_CONTRACT_LIMIT) setIndex(index + 1)
    else setStep('review')
  }

  function edit(contract: ContractRow | null) {
    window.scrollTo(0, 0)
    setDirection(contract ? 1 : -1)
    setEditing(contract)
  }

  function pickMore() {
    setPicked([])
    setIndex(0)
    setDirection(-1)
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
    <section className="overflow-x-clip">
      <ol className="mb-10 grid grid-cols-3 gap-2">
        {steps.map((s, i) => (
          <li key={s} aria-current={s === step ? 'step' : undefined} className="text-xs font-medium">
            <span className="mb-2 block h-1 overflow-hidden rounded-full bg-line-strong">
              <span
                className={cn(
                  'block h-full origin-left bg-accent transition-transform duration-400 ease-out-soft',
                  i > steps.indexOf(step) && 'scale-x-0',
                )}
              />
            </span>
            <span className="sr-only">{t.onboarding.steps[s]}</span>
          </li>
        ))}
      </ol>

      <div key={`${step}-${index}-${editing?.id}`} className="step-in" style={{ '--from': direction } as CSSProperties}>
      {step === 'pick' && (
        <>
          <h1 className="text-2xl font-bold text-ink-950">{t.onboarding.pickTitle}</h1>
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
                    'flex min-h-14 items-center justify-between gap-2 rounded-xl border px-4 py-3 text-left text-sm font-semibold transition duration-150 active:scale-[0.97]',
                    selected ? 'border-accent bg-tint text-ink-950' : 'border-line-strong bg-surface text-ink-900 hover:border-ink-400',
                  )}
                >
                  {t.categories[category]}
                  <span
                    aria-hidden
                    className={cn(
                      'grid size-5 shrink-0 place-items-center rounded-full border transition-colors',
                      selected ? 'border-accent bg-accent text-on-accent' : 'border-line-strong',
                    )}
                  >
                    <svg viewBox="0 0 12 12" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={cn('size-3 transition-opacity', !selected && 'opacity-0')}>
                      <path
                        d="m2.5 6.3 2.3 2.3 4.7-5"
                        pathLength={1}
                        strokeDasharray={1}
                        className="transition-[stroke-dashoffset] duration-200"
                        strokeDashoffset={selected ? 0 : 1.2}
                      />
                    </svg>
                  </span>
                </button>
              )
            })}
          </div>
          <div className="mt-8 flex flex-wrap items-center gap-x-7 gap-y-3">
            <button type="button" disabled={!picked.length} onClick={() => { setDirection(1); setStep('fill') }} className={buttonClass}>
              {t.onboarding.next}
            </button>
            <button type="button" onClick={() => { setDirection(1); setStep('review') }} className={quietButtonClass}>
              {t.onboarding.skip}
            </button>
          </div>
        </>
      )}

      {step === 'fill' && (
        <>
          <div className="flex items-center justify-between text-sm">
            <p className="text-ink-500">{t.onboarding.progress(index + 1, picked.length)}</p>
            {index === 0 && (
              <button type="button" onClick={() => { setDirection(-1); setStep('pick') }} className={linkClass}>
                {t.onboarding.back}
              </button>
            )}
          </div>
          <h1 className="mb-6 mt-1 text-2xl font-bold text-ink-950">{t.categories[picked[index]]}</h1>
          <ContractForm
            key={index}
            category={picked[index]}
            onSave={async (input) => {
              await onSave(input)
              advance(contracts.length + 1)
            }}
            actions={
              <button type="button" onClick={() => advance(contracts.length)} className={quietButtonClass}>
                {t.onboarding.skip}
              </button>
            }
          />
        </>
      )}

      {step === 'review' && editing && (
        <>
          <h1 className="mb-6 text-2xl font-bold text-ink-950">{editing.provider_name}</h1>
          <ContractForm
            initial={editing}
            onSave={async (input) => {
              await onUpdate(editing.id, input)
              edit(null)
            }}
            actions={<button type="button" onClick={() => edit(null)} className={secondaryButtonClass}>{t.form.cancel}</button>}
          />
        </>
      )}

      {step === 'review' && !editing && (
        <>
          <h1 className="text-2xl font-bold text-ink-950">{t.onboarding.reviewTitle}</h1>
          {contracts.length > 0
            ? <ContractList contracts={contracts} today={todayIso()} onEdit={edit} onDelete={onDelete} />
            : <p className="mt-6 text-ink-500">{t.onboarding.none}</p>}
          {atLimit && <div className="mt-6"><LimitNotice /></div>}
          {failed && <p role="alert" className="mt-6 text-sm text-danger">{t.onboarding.finishError}</p>}
          <div className="mt-8 flex flex-wrap items-center gap-x-7 gap-y-3">
            <button type="button" disabled={finishing} aria-busy={finishing} onClick={finish} className={buttonClass}>{t.onboarding.finish}</button>
            {!atLimit && (
              <button type="button" onClick={pickMore} className={secondaryButtonClass}>{t.onboarding.addMore}</button>
            )}
          </div>
        </>
      )}
      </div>
    </section>
  )
}
