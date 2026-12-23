import { useEffect, useRef, useState, type Dispatch, type ReactNode, type SetStateAction } from 'react'
import { useLanguage } from '../i18n/useLanguage'
import type { ContractRow } from '../lib/types'

const UNDO_MS = 7000

interface Store {
  remove: (contract: ContractRow) => Promise<void>
  restore: (contract: ContractRow) => Promise<void>
}

/**
 * Deletes straight away and offers to undo it for a few seconds.
 * Render `toast` on the same page.
 */
export function useDeleteWithUndo<T extends ContractRow[] | null>(
  setContracts: Dispatch<SetStateAction<T>>,
  { remove, restore }: Store,
): { onDelete: (contract: ContractRow) => void; toast: ReactNode } {
  const { t } = useLanguage()
  const [message, setMessage] = useState<{ text: string; contract: ContractRow | null } | null>(null)
  const removal = useRef<Promise<void>>(Promise.resolve())
  const undoButton = useRef<HTMLButtonElement>(null)

  useEffect(() => {
    if (!message) return
    // The deleted row had the focus, so hand it to the way back.
    undoButton.current?.focus({ preventScroll: true })
    const timer = setTimeout(() => setMessage(null), UNDO_MS)
    return () => clearTimeout(timer)
  }, [message])

  const hide = (id: string) => setContracts((prev) => (prev ?? []).filter((c) => c.id !== id) as T)
  const show = (contract: ContractRow) =>
    setContracts((prev) => [...(prev ?? []).filter((c) => c.id !== contract.id), contract] as T)

  function onDelete(contract: ContractRow) {
    hide(contract.id)
    setMessage({ text: t.undo.deleted(contract.provider_name), contract })
    removal.current = remove(contract)
    removal.current.catch(() => {
      show(contract)
      setMessage({ text: t.undo.deleteFailed, contract: null })
    })
  }

  async function undo(contract: ContractRow) {
    setMessage(null)
    try {
      await removal.current
    } catch {
      return // nothing was deleted, and the row is already back
    }
    show(contract)
    try {
      await restore(contract)
    } catch {
      hide(contract.id)
      setMessage({ text: t.undo.undoFailed, contract: null })
    }
  }

  const contract = message?.contract
  const toast = (
    <div
      role="status"
      className="pointer-events-none fixed inset-x-4 bottom-[calc(max(1rem,env(safe-area-inset-bottom))+5.25rem)] z-10 mx-auto max-w-md sm:bottom-6"
    >
      {message && (
        <div className="toast-in pointer-events-auto flex min-h-13 items-center justify-between gap-4 rounded-2xl bg-ink-950 py-1.5 pl-5 pr-2 text-sm font-medium text-canvas shadow-floating">
          <span className="min-w-0 truncate">{message.text}</span>
          {contract && (
            <button
              ref={undoButton}
              type="button"
              onClick={() => undo(contract)}
              className="min-h-10 shrink-0 rounded-xl px-4 font-semibold transition active:scale-95 hover:bg-canvas/15 focus-visible:outline-canvas"
            >
              {t.undo.undo}
            </button>
          )}
        </div>
      )}
    </div>
  )
  return { onDelete, toast }
}
