import { createContext, useContext, useEffect, useRef, useState, type ReactNode } from 'react'
import type { Currency, Entry, State } from './types'
import { seed } from './seed'
import { formatMoney } from './utils'
import { fetchAll, save, sb, SHOP_EMAIL } from './cloud'

const KEY = 'cabine-state-v1'
const isTestEntry = (e: Entry) => e.why.trim().toLowerCase() === 'wer' && /zimga/i.test(e.who)
const CUR_KEY = 'cabine-currency'

/** Без Supabase всё хранится в браузере, как раньше */
function loadLocal(): State {
  try {
    const raw = localStorage.getItem(KEY)
    if (raw) return { ...seed(), ...JSON.parse(raw) }
  } catch {
    /* повреждённые данные — начинаем с примера */
  }
  return seed()
}

const localCurrency = (): Currency => (localStorage.getItem(CUR_KEY) === 'uzs' ? 'uzs' : 'usd')

const empty = (): State => ({
  shop: 'Душевые кабины',
  currency: localCurrency(),
  rate: 12900,
  investors: [],
  models: [],
  overrides: {},
  entries: [],
})

/** local — без базы; loading / login / ready — с базой */
export type Status = 'local' | 'loading' | 'login' | 'ready' | 'error'

type Toast = { text: string; undo?: State } | null

type StoreValue = {
  state: State
  status: Status
  /** Меняет копию состояния. Если передан msg — показывает уведомление с кнопкой «Отменить». */
  update: (fn: (draft: State) => void, msg?: string) => void
  toast: Toast
  undo: () => void
  signIn: (password: string) => Promise<boolean>
  signOut: () => void
  /** Короткое уведомление внизу экрана */
  notify: (text: string) => void
}

const StoreContext = createContext<StoreValue | null>(null)

export function StoreProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<State>(() => (sb ? empty() : loadLocal()))
  const [status, setStatus] = useState<Status>(sb ? 'loading' : 'local')
  const [toast, setToast] = useState<Toast>(null)
  const current = useRef(state)
  const timer = useRef<number | undefined>(undefined)
  const pending = useRef(0)
  const reloadLater = useRef(false)

  const put = (s: State) => {
    current.current = s
    setState(s)
  }

  const showToast = (t: Toast) => {
    setToast(t)
    clearTimeout(timer.current)
    timer.current = window.setTimeout(() => setToast(null), 4000)
  }

  /** Забирает свежие данные из базы (не во время сохранения, чтобы не мигало) */
  const reload = async () => {
    if (pending.current) {
      reloadLater.current = true
      return
    }
    try {
      const data = await fetchAll()
      let s: State = { ...data, currency: current.current.currency }
      // разовая чистка: пробная запись «wer» на OʻZIMGA
      if (s.entries.some(isTestEntry)) {
        const next = { ...s, entries: s.entries.filter((e) => !isTestEntry(e)) }
        save(s, next).catch(() => {})
        s = next
      }
      put(s)
      setStatus('ready')
    } catch {
      setStatus('error')
    }
  }

  const persist = (prev: State, next: State) => {
    if (!sb) return
    pending.current++
    save(prev, next)
      .catch(() => {
        showToast({ text: 'Не сохранилось — проверьте интернет' })
        reloadLater.current = true
      })
      .finally(() => {
        pending.current--
        if (!pending.current && reloadLater.current) {
          reloadLater.current = false
          reload()
        }
      })
  }

  // Вход: проверяем сессию и следим за входом/выходом
  useEffect(() => {
    if (!sb) return
    sb.auth.getSession().then(({ data }) => (data.session ? reload() : setStatus('login')))
    const { data } = sb.auth.onAuthStateChange((event) => {
      if (event === 'SIGNED_IN') reload()
      if (event === 'SIGNED_OUT') {
        put(empty())
        setStatus('login')
      }
    })
    return () => data.subscription.unsubscribe()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  // Изменения от других людей приходят сразу
  useEffect(() => {
    if (!sb || status !== 'ready') return
    let t: number | undefined
    const ch = sb
      .channel('db')
      .on('postgres_changes', { event: '*', schema: 'public' }, () => {
        clearTimeout(t)
        t = window.setTimeout(reload, 400)
      })
      .subscribe()
    return () => {
      clearTimeout(t)
      sb?.removeChannel(ch)
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [status])

  useEffect(() => {
    try {
      localStorage.setItem(CUR_KEY, state.currency)
      if (!sb) localStorage.setItem(KEY, JSON.stringify(state))
    } catch {
      /* хранилище недоступно — работаем без сохранения */
    }
  }, [state])

  const update: StoreValue['update'] = (fn, msg) => {
    const prev = current.current
    const next = structuredClone(prev)
    fn(next)
    put(next)
    persist(prev, next)
    if (msg) showToast({ text: msg, undo: prev })
  }

  const undo = () => {
    if (!toast?.undo) return
    const prev = current.current
    const next = { ...toast.undo, currency: prev.currency }
    put(next)
    persist(prev, next)
    setToast(null)
  }

  const signIn = async (password: string) => {
    if (!sb) return false
    const { error } = await sb.auth.signInWithPassword({ email: SHOP_EMAIL, password })
    return !error
  }

  const signOut = () => void sb?.auth.signOut()

  return (
    <StoreContext.Provider value={{ state, status, update, toast, undo, signIn, signOut, notify: (text) => showToast({ text }) }}>{children}</StoreContext.Provider>
  )
}

export function useStore() {
  const ctx = useContext(StoreContext)
  if (!ctx) throw new Error('useStore должен использоваться внутри StoreProvider')
  return ctx
}

export function useMoney() {
  const { state } = useStore()
  return (v: number) => formatMoney(v, state.currency, state.rate)
}
