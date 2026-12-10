import { createClient } from '@supabase/supabase-js'
import type { State } from './types'

const url = import.meta.env.VITE_SUPABASE_URL as string | undefined
const key = import.meta.env.VITE_SUPABASE_ANON_KEY as string | undefined

/** Общий логин магазина: на сайте вводят только пароль */
export const SHOP_EMAIL = (import.meta.env.VITE_SHOP_EMAIL as string | undefined) ?? ''

/** null — Supabase не настроен, приложение работает локально в браузере */
export const sb = url && key ? createClient(url, key) : null

const TABLES = ['investors', 'models', 'entries'] as const

type Settings = Pick<State, 'shop' | 'rate' | 'overrides'>
const settingsOf = (s: State): Settings => ({ shop: s.shop, rate: s.rate, overrides: s.overrides })

const byId = (a: { id: number }, b: { id: number }) => a.id - b.id

export async function fetchAll(): Promise<Omit<State, 'currency'>> {
  const db = sb!
  const [inv, mod, ent, set] = await Promise.all([
    db.from('investors').select('data'),
    db.from('models').select('data'),
    db.from('entries').select('data'),
    db.from('settings').select('data').eq('id', 1).maybeSingle(),
  ])
  const err = inv.error ?? mod.error ?? ent.error ?? set.error
  if (err) throw err
  const s = (set.data?.data ?? {}) as Partial<Settings>
  return {
    shop: s.shop ?? 'Душевые кабины',
    rate: s.rate ?? 12900,
    overrides: s.overrides ?? {},
    investors: (inv.data ?? []).map((r) => r.data).sort(byId),
    models: (mod.data ?? []).map((r) => r.data).sort(byId),
    entries: (ent.data ?? []).map((r) => r.data).sort(byId),
  }
}

/** Сохраняет в базу только то, что изменилось между prev и next */
export async function save(prev: State, next: State) {
  const db = sb!
  const jobs: PromiseLike<{ error: unknown }>[] = []

  for (const t of TABLES) {
    const before = new Map<number, string>(prev[t].map((x) => [x.id, JSON.stringify(x)]))
    const changed = (next[t] as { id: number }[]).filter((x) => before.get(x.id) !== JSON.stringify(x))
    const ids = new Set(next[t].map((x) => x.id))
    const removed = prev[t].filter((x) => !ids.has(x.id)).map((x) => x.id)
    if (changed.length) jobs.push(db.from(t).upsert(changed.map((x) => ({ id: x.id, data: x }))))
    if (removed.length) jobs.push(db.from(t).delete().in('id', removed))
  }

  const a = settingsOf(prev)
  const b = settingsOf(next)
  if (JSON.stringify(a) !== JSON.stringify(b)) jobs.push(db.from('settings').upsert({ id: 1, data: b }))

  const results = await Promise.all(jobs)
  const failed = results.find((r) => r.error)
  if (failed) throw failed.error
}

export type HistoryRow = {
  id: number
  at: string
  tbl: 'investors' | 'models' | 'entries' | 'settings'
  op: 'INSERT' | 'UPDATE' | 'DELETE'
  row_id: number
  old: Record<string, unknown> | null
  new: Record<string, unknown> | null
}

export async function fetchHistory(limit = 300): Promise<HistoryRow[]> {
  const { data, error } = await sb!.from('history').select('*').order('at', { ascending: false }).limit(limit)
  if (error) throw error
  return data
}
