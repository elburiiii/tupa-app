import { useState, type FormEvent } from 'react'
import { useNavigate } from 'react-router'
import { buttonClass, inputClass, labelClass } from '../components/ui'
import { useLanguage } from '../i18n/useLanguage'
import { MIN_PASSWORD_LENGTH } from '../lib/config'
import { supabase } from '../lib/supabase'

/** Opened from the password reset email, which signs the user in. */
export function NewPasswordPage() {
  const { t } = useLanguage()
  const navigate = useNavigate()
  const [password, setPassword] = useState('')
  const [busy, setBusy] = useState(false)
  const [failed, setFailed] = useState(false)

  async function handleSubmit(event: FormEvent) {
    event.preventDefault()
    setBusy(true)
    setFailed(false)
    const { error } = await supabase.auth.updateUser({ password })
    setBusy(false)
    if (error) setFailed(true)
    else navigate('/', { replace: true })
  }

  return (
    <section className="mx-auto max-w-sm">
      <h1 className="text-2xl font-bold text-ink-950">{t.login.newPasswordTitle}</h1>
      <form onSubmit={handleSubmit} className="mt-6 space-y-4">
        <label className={labelClass}>
          {t.login.password}
          <input
            type="password" required minLength={MIN_PASSWORD_LENGTH} autoComplete="new-password"
            value={password} onChange={(e) => setPassword(e.target.value)} className={inputClass}
          />
          <span className="mt-1 block text-xs font-normal text-ink-500">{t.login.passwordHint(MIN_PASSWORD_LENGTH)}</span>
        </label>
        {failed && <p role="alert" className="text-sm text-red-700">{t.login.errorNewPassword}</p>}
        <button type="submit" disabled={busy} className={buttonClass}>{t.login.newPasswordSubmit}</button>
      </form>
    </section>
  )
}
