import { createContext, useContext, useEffect, useRef, useState, type ReactNode } from 'react'
import type { State } from './types'
import { seed } from './seed'
import { formatMoney } from './utils'

const KEY = 'cabine-state-v1'

function load(): State {
  try {
    const raw = localStorage.getItem(KEY)
    if (raw) return { ...seed(), ...JSON.parse(raw) }
  } catch {
    /* повреждённые данные — начинаем с примера */
  }
  return seed()
}

type Toast = { text: string; undo?: State } | null

type StoreValue = {
  state: State
  /** Меняет копию состояния. Если передан msg — показывает уведомление с кнопкой «Отменить». */
  update: (fn: (draft: State) => void, msg?: string) => void
  toast: Toast
  undo: () => void
}

const StoreContext = createContext<StoreValue | null>(null)

export function StoreProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<State>(load)
  const [toast, setToast] = useState<Toast>(null)
  const current = useRef(state)
  const timer = useRef<number | undefined>(undefined)

  useEffect(() => {
    try {
      localStorage.setItem(KEY, JSON.stringify(state))
    } catch {
      /* хранилище недоступно — работаем без сохранения */
    }
  }, [state])

  const showToast = (t: Toast) => {
    setToast(t)
    clearTimeout(timer.current)
    timer.current = window.setTimeout(() => setToast(null), 4000)
  }

  const update: StoreValue['update'] = (fn, msg) => {
    const prev = current.current
    const next = structuredClone(prev)
    fn(next)
    current.current = next
    setState(next)
    if (msg) showToast({ text: msg, undo: prev })
  }

  const undo = () => {
    if (!toast?.undo) return
    current.current = toast.undo
    setState(toast.undo)
    setToast(null)
  }

  return <StoreContext.Provider value={{ state, update, toast, undo }}>{children}</StoreContext.Provider>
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
