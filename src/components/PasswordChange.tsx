import { useState } from 'react'
import { sb, SHOP_EMAIL } from '../cloud'

/** «Сменить пароль» в верхнем меню: одно поле, пароль меняется в Supabase */
export function PasswordChange() {
  const [open, setOpen] = useState(false)
  const [busy, setBusy] = useState(false)
  const [msg, setMsg] = useState<{ ok: boolean; text: string } | null>(null)
  if (!sb) return null
  const auth = sb.auth

  const submit = async (form: HTMLFormElement) => {
    const next = String(new FormData(form).get('next'))
    if (next.length < 6) return setMsg({ ok: false, text: 'Минимум 6 символов' })
    setBusy(true)
    setMsg(null)
    const { error } = await auth.updateUser({ password: next })
    setBusy(false)
    if (error)
      return setMsg({
        ok: false,
        text: /different/i.test(error.message) ? 'Это и есть текущий пароль' : 'Не получилось — проверьте интернет',
      })
    form.reset()
    setOpen(false)
    setMsg({ ok: true, text: 'Пароль сменён' })
    setTimeout(() => setMsg(null), 4000)
  }

  return (
    <div className="pwc">
      {open ? (
        <form
          onSubmit={(e) => {
            e.preventDefault()
            submit(e.currentTarget)
          }}
        >
          {/* скрытый логин — чтобы браузер/телефон запомнил новый пароль */}
          <input type="email" name="username" value={SHOP_EMAIL} autoComplete="username" readOnly hidden />
          <input className="in" name="next" type="password" placeholder="Новый пароль" autoComplete="new-password" autoFocus required />
          <button className="sell" disabled={busy}>
            {busy ? '…' : 'Сохранить'}
          </button>
          <button type="button" className="ghost" onClick={() => setOpen(false)}>
            ✕
          </button>
        </form>
      ) : (
        <button
          type="button"
          className="out-btn"
          onClick={() => {
            setOpen(true)
            setMsg(null)
          }}
        >
          🔒 Сменить пароль
        </button>
      )}
      {msg && <span className={msg.ok ? 'okm' : 'bad'}>{msg.text}</span>}
    </div>
  )
}
