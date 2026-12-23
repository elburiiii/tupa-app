import { useState, type FormEvent } from 'react'
import { Navigate } from 'react-router'
import { useAuth } from '../auth/context'
import { Header } from '../components/Header'
import { buttonClass, inputClass, labelClass, linkClass } from '../components/ui'
import { useLanguage } from '../i18n/useLanguage'
import { MIN_PASSWORD_LENGTH } from '../lib/config'
import { supabase } from '../lib/supabase'

type Mode = 'signUp' | 'signIn' | 'forgot'
type Message = 'errorSignIn' | 'errorSignUp' | 'errorExists' | 'errorForgot'

/** Create an account, sign in, or ask for a password reset link. */
export function LoginPage() {
  const { session } = useAuth()
  const { t } = useLanguage()
  const [mode, setMode] = useState<Mode>('signUp')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState<Message | null>(null)
  const [sent, setSent] = useState(false)

  if (session) return <Navigate to="/" replace />

  function switchTo(next: Mode, message: Message | null = null) {
    setMode(next)
    setError(message)
    setSent(false)
  }

  async function handleSubmit(event: FormEvent) {
    event.preventDefault()
    setBusy(true)
    setError(null)
    const address = email.trim()
    if (mode === 'signIn') {
      const result = await supabase.auth.signInWithPassword({ email: address, password })
      if (result.error) setError('errorSignIn')
    } else if (mode === 'signUp') {
      const result = await supabase.auth.signUp({
        email: address,
        password,
        options: { emailRedirectTo: window.location.origin },
      })
      if (result.error) setError('errorSignUp')
      // Supabase sends no email for an address that already has an account; it returns a user without identities.
      else if (result.data.user?.identities?.length === 0) switchTo('signIn', 'errorExists')
      // No session means the project asks for the email address to be confirmed first.
      else if (!result.data.session) setSent(true)
    } else {
      const result = await supabase.auth.resetPasswordForEmail(address, {
        redirectTo: `${window.location.origin}/new-password`,
      })
      if (result.error) setError('errorForgot')
      else setSent(true)
    }
    setBusy(false)
  }

  const copy = t.login[mode]
  return (
    <div className="min-h-screen">
      <Header logo={t.appName} />
      <main className="mx-auto max-w-sm px-4 pb-16 pt-10 sm:pt-20">
      <h1 className="text-3xl font-bold text-ink-950">{copy.title}</h1>
      {mode === 'forgot' && <p className="mt-2 text-ink-700">{t.login.forgotIntro}</p>}

      {sent ? (
        <p role="status" className="mt-6 rounded-lg bg-tint p-4 text-sm text-ink-700">{t.login.sent(email.trim())}</p>
      ) : (
        <form onSubmit={handleSubmit} className="mt-6 space-y-4">
          <label className={labelClass}>
            {t.login.email}
            <input
              type="email" required autoComplete="email"
              value={email} onChange={(e) => setEmail(e.target.value)} className={inputClass}
            />
          </label>
          {mode !== 'forgot' && (
            <label className={labelClass}>
              {t.login.password}
              <input
                type="password" required
                minLength={mode === 'signUp' ? MIN_PASSWORD_LENGTH : undefined}
                autoComplete={mode === 'signUp' ? 'new-password' : 'current-password'}
                value={password} onChange={(e) => setPassword(e.target.value)} className={inputClass}
              />
              {mode === 'signUp' && (
                <span className="mt-1 block text-xs font-normal text-ink-500">{t.login.passwordHint(MIN_PASSWORD_LENGTH)}</span>
              )}
            </label>
          )}
          {error && <p role="alert" className="text-sm text-danger">{t.login[error]}</p>}
          <button type="submit" disabled={busy} aria-busy={busy} className={`${buttonClass} w-full`}>
            {busy ? t.login.sending : copy.submit}
          </button>
        </form>
      )}

      <div className="mt-6 space-y-2 text-sm text-ink-500">
        {mode === 'signIn' && (
          <p><button type="button" onClick={() => switchTo('forgot')} className={linkClass}>{t.login.forgotLink}</button></p>
        )}
        <p>
          {mode === 'signUp' ? t.login.haveAccount : t.login.noAccount}{' '}
          <button type="button" onClick={() => switchTo(mode === 'signUp' ? 'signIn' : 'signUp')} className={linkClass}>
            {mode === 'signUp' ? t.login.signIn.submit : t.login.signUp.submit}
          </button>
        </p>
      </div>
      </main>
    </div>
  )
}
