import { useState } from 'react'
import { sb, SHOP_EMAIL } from '../cloud'
import { useStore } from '../store'
import { InstallButton } from './InstallButton'

/** Вход по одному общему паролю магазина; тут же можно сменить пароль */
export function Login() {
  const { signIn, notify } = useStore()
  const [change, setChange] = useState(false)
  const [busy, setBusy] = useState(false)
  const [err, setErr] = useState('')

  const submit = async (form: HTMLFormElement) => {
    const f = new FormData(form)
    const next = String(f.get('next') ?? '')
    if (change && next.length < 6) return setErr('Новый пароль — минимум 6 символов')
    setBusy(true)
    setErr('')
    const ok = await signIn(String(f.get('p')))
    if (!ok) {
      setBusy(false)
      return setErr(change ? 'Текущий пароль неверный' : 'Неверный пароль')
    }
    if (change && sb) {
      const { error } = await sb.auth.updateUser({ password: next })
      notify(error ? 'Пароль не сменился — попробуйте ещё раз' : 'Пароль сменён')
    }
  }

  return (
    <main className="login">
      <div className="c">
        <form
          onSubmit={(e) => {
            e.preventDefault()
            submit(e.currentTarget)
          }}
        >
          <h1>Душевые кабины</h1>
          <p className="mut">{change ? 'Введите текущий пароль и придумайте новый' : 'Введите пароль, чтобы открыть учёт'}</p>
          <input type="email" name="username" value={SHOP_EMAIL} autoComplete="username" readOnly hidden />
          <input
            className="in"
            name="p"
            type="password"
            placeholder={change ? 'Текущий пароль' : 'Пароль'}
            autoFocus
            required
            autoComplete="current-password"
          />
          {change && (
            <input className="in" name="next" type="password" placeholder="Новый пароль" required autoComplete="new-password" />
          )}
          {err && <p className="bad">{err}</p>}
          <button className="sell" disabled={busy}>
            {busy ? 'Проверяю…' : change ? 'Сменить и войти' : 'Войти'}
          </button>
        </form>
        <InstallButton />
        <button
          type="button"
          className="out-btn"
          onClick={() => {
            setChange(!change)
            setErr('')
          }}
        >
          {change ? '← Просто войти' : '🔒 Сменить пароль'}
        </button>
      </div>
    </main>
  )
}
