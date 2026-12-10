export type Investor = { id: number; name: string }

export type Model = {
  id: number
  investorId: number | null
  name: string
  variant: string
  size: string
  note: string
  img: string
  price: number
  cost: number | null
  stock: number
  sold: number
  revenue: number
  cogs: number
  oldPrice?: number
}

export type EntryType = 'in' | 'out'

export type Entry = {
  id: number
  type: EntryType
  sum: number
  who: string
  why: string
  date: string // YYYY-MM-DD, локальная дата
}

export type Currency = 'usd' | 'uzs'
export type OverrideKey = 'rev' | 'cog' | 'pro'

export type State = {
  shop: string
  currency: Currency
  rate: number
  investors: Investor[]
  models: Model[]
  overrides: Partial<Record<OverrideKey, number>>
  entries: Entry[]
}

/** Фильтр по инвестору: 'all', id инвестора или 'none' (без инвестора) */
export type InvestorFilter = 'all' | 'none' | number
