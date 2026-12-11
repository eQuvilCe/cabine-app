import { useState } from 'react'
import { useStore } from '../store'
import { InstallButton } from './InstallButton'

/** Вход по одному общему паролю магазина */
export function Login() {
  const { signIn } = useStore()
  const [busy, setBusy] = useState(false)
  const [wrong, setWrong] = useState(false)

  return (
    <main className="login">
      <form
        className="c"
        onSubmit={async (e) => {
          e.preventDefault()
          setBusy(true)
          setWrong(false)
          const ok = await signIn(String(new FormData(e.currentTarget).get('p')))
          setBusy(false)
          setWrong(!ok)
        }}
      >
        <h1>Душевые кабины</h1>
        <p className="mut">Введите пароль, чтобы открыть учёт</p>
        <input className="in" name="p" type="password" placeholder="Пароль" autoFocus required autoComplete="current-password" />
        {wrong && <p className="bad">Неверный пароль</p>}
        <button className="sell" disabled={busy}>
          {busy ? 'Проверяю…' : 'Войти'}
        </button>
        <InstallButton />
      </form>
    </main>
  )
}
