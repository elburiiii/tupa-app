/** Shared class names for form controls and buttons. */

// 16px text on phones, so iOS doesn't zoom in when a field is focused.
export const inputClass =
  'mt-1.5 block w-full rounded-lg border border-line-strong bg-surface px-3 py-2.5 text-base text-ink-950 transition-colors focus:border-accent focus:outline-none focus:ring-3 focus:ring-tint-ring sm:py-2 sm:text-sm'
export const labelClass = 'block text-sm font-medium text-ink-700'

const buttonBase =
  'inline-flex min-h-11 items-center justify-center whitespace-nowrap rounded-lg px-4 text-sm font-semibold transition duration-150 active:scale-[0.97] disabled:pointer-events-none sm:min-h-10'
export const buttonClass = `${buttonBase} busy-bar relative overflow-hidden bg-primary text-white shadow-raised hover:bg-primary-hover disabled:opacity-60 aria-busy:opacity-100`
export const secondaryButtonClass = `${buttonBase} border border-line-strong bg-surface text-ink-900 hover:border-ink-400`
export const quietButtonClass = `${buttonBase} -mx-4 text-ink-700 hover:text-ink-950 hover:underline underline-offset-4`
export const linkClass = 'font-medium text-accent underline underline-offset-2'
