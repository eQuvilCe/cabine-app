import { useState } from 'react'
import { sb, SHOP_EMAIL } from '../cloud'

/** Низ страницы: «Сменить пароль». Пароль меняется в Supabase — у всех сразу новый */
export function PasswordFooter() {
  const [open, setOpen] = useState(false)
  const [busy, setBusy] = useState(false)
  const [msg, setMsg] = useState<{ ok: boolean; text: string } | null>(null)
  if (!sb) return null
  const auth = sb.auth

  const submit = async (form: HTMLFormElement) => {
    const f = new FormData(form)
    const cur = String(f.get('cur'))
    const next = String(f.get('next'))
    if (next.length < 6) return setMsg({ ok: false, text: 'Новый пароль — минимум 6 символов' })
    if (next !== String(f.get('again'))) return setMsg({ ok: false, text: 'Новые пароли не совпадают' })
    if (next === cur) return setMsg({ ok: false, text: 'Новый пароль такой же, как старый' })

    setBusy(true)
    setMsg(null)
    // сначала проверяем старый пароль
    const check = await auth.signInWithPassword({ email: SHOP_EMAIL, password: cur })
    if (check.error) {
      setBusy(false)
      return setMsg({ ok: false, text: 'Текущий пароль неверный' })
    }
    const { error } = await auth.updateUser({ password: next })
    setBusy(false)
    if (error) return setMsg({ ok: false, text: 'Не получилось сменить — проверьте интернет и попробуйте ещё раз' })
    form.reset()
    setOpen(false)
    setMsg({ ok: true, text: 'Пароль сменён. Новый пароль скажите другу — старый больше не подходит.' })
  }

  return (
    <footer className="wrap pwf">
      {msg && <p className={msg.ok ? 'okm' : 'bad'}>{msg.text}</p>}
      {open ? (
        <form
          className="c"
          onSubmit={(e) => {
            e.preventDefault()
            submit(e.currentTarget)
          }}
        >
          <h3>Сменить пароль</h3>
          {/* скрытый логин — чтобы телефон/браузер запомнил новый пароль */}
          <input type="email" name="username" value={SHOP_EMAIL} autoComplete="username" readOnly hidden />
          <input className="in" name="cur" type="password" placeholder="Текущий пароль" autoComplete="current-password" required />
          <input className="in" name="next" type="password" placeholder="Новый пароль" autoComplete="new-password" required />
          <input className="in" name="again" type="password" placeholder="Новый пароль ещё раз" autoComplete="new-password" required />
          <div className="pwb">
            <button className="sell" disabled={busy}>
              {busy ? 'Меняю…' : 'Сменить'}
            </button>
            <button
              type="button"
              className="ghost"
              onClick={() => {
                setOpen(false)
                setMsg(null)
              }}
            >
              Отмена
            </button>
          </div>
        </form>
      ) : (
        <button
          className="out-btn"
          onClick={() => {
            setOpen(true)
            setMsg(null)
          }}
        >
          🔒 Сменить пароль
        </button>
      )}
    </footer>
  )
}
