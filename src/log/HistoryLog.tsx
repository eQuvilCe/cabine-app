import { useEffect, useState } from 'react'
import { fetchHistory, type HistoryRow } from '../cloud'
import { useMoney, useStore } from '../store'
import { formatSum } from '../utils'

const WHAT: Record<HistoryRow['tbl'], string> = {
  models: 'Кабина',
  investors: 'Инвестор',
  entries: 'Запись',
  settings: 'Настройки',
}
const OP: Record<HistoryRow['op'], string> = { INSERT: 'добавлена', UPDATE: 'изменена', DELETE: 'удалена' }
const OP_M: Record<HistoryRow['op'], string> = { INSERT: 'добавлен', UPDATE: 'изменён', DELETE: 'удалён' }
const OP_N: Record<HistoryRow['op'], string> = { INSERT: 'добавлены', UPDATE: 'изменены', DELETE: 'удалены' }

/** Подписи полей; поля без подписи (фото, служебные) не показываем */
const FIELDS: Record<string, string> = {
  name: 'Название',
  variant: 'Вариант',
  size: 'Размер',
  note: 'Заметка',
  price: 'Цена',
  cost: 'Себестоимость',
  stock: 'На складе',
  sold: 'Продано',
  revenue: 'Доход',
  investorId: 'Инвестор',
  type: 'Тип',
  sum: 'Сумма',
  who: 'На кого',
  why: 'За что',
  date: 'Дата',
  shop: 'Название магазина',
  rate: 'Курс',
}
const MONEY = new Set(['price', 'cost', 'revenue'])

type Data = Record<string, unknown>

function title(r: HistoryRow) {
  const d = (r.new ?? r.old ?? {}) as Data
  if (r.tbl === 'models') return [d.name, d.size, d.variant].filter(Boolean).join(' ')
  if (r.tbl === 'investors') return String(d.name ?? '')
  if (r.tbl === 'entries') return `${d.type === 'in' ? 'Пришло' : 'Ушло'} · ${d.who || 'Без имени'}${d.why ? ' — ' + d.why : ''}`
  return ''
}

const time = (at: string) =>
  new Date(at).toLocaleString('ru-RU', { day: 'numeric', month: 'long', hour: '2-digit', minute: '2-digit' })

/** История всех изменений: что было и что стало. Удалённое тоже здесь. */
export function HistoryLog() {
  const { state } = useStore()
  const money = useMoney()
  const [rows, setRows] = useState<HistoryRow[] | null>(null)
  const [failed, setFailed] = useState(false)

  // перечитываем журнал при каждом изменении данных
  useEffect(() => {
    fetchHistory()
      .then(setRows)
      .catch(() => setFailed(true))
  }, [state])

  const investorName = (id: unknown) =>
    id == null ? 'без инвестора' : (state.investors.find((i) => i.id === id)?.name ?? `инвестор №${id}`)

  const show = (k: string, v: unknown) => {
    if (v == null || v === '') return '—'
    if (k === 'sum' && typeof v === 'number') return formatSum(v)
    if (MONEY.has(k) && typeof v === 'number') return money(v)
    if (k === 'investorId') return investorName(v)
    if (k === 'type') return v === 'in' ? 'пришло' : 'ушло'
    if (k === 'rate') return `${Number(v).toLocaleString('ru-RU')} сум`
    return String(v)
  }

  if (failed) return <p className="mut">Не удалось загрузить историю — проверьте интернет.</p>
  if (!rows) return <p className="mut">Загрузка…</p>

  return (
    <section>
      <h2>История изменений</h2>
      <p className="mut" style={{ marginTop: -6 }}>
        Всё, что добавляли, меняли и удаляли. Удалённое не пропадает — оно остаётся здесь.
      </p>
      <div className="box">
        {!rows.length && <p className="mut">Пока ничего не менялось</p>}
        {rows.map((r) => {
          const keys = Object.keys(FIELDS).filter((k) => {
            if (r.op !== 'UPDATE') return false
            return JSON.stringify(r.old?.[k]) !== JSON.stringify(r.new?.[k])
          })
          const photo = r.op === 'UPDATE' && r.old?.img !== r.new?.img
          if (r.op === 'UPDATE' && !keys.length && !photo) return null
          const op = r.tbl === 'investors' ? OP_M : r.tbl === 'settings' ? OP_N : OP
          const snap = (r.op === 'DELETE' ? r.old : r.new) as Data | null
          return (
            <div className={`hl ${r.op.toLowerCase()}`} key={r.id}>
              <div className="top">
                <b>
                  {WHAT[r.tbl]} {op[r.op]}
                  {title(r) && <span> · {title(r)}</span>}
                </b>
                <span className="mut">{time(r.at)}</span>
              </div>
              {r.op === 'UPDATE' ? (
                <ul>
                  {keys.map((k) => (
                    <li key={k}>
                      {FIELDS[k]}: <s>{show(k, r.old?.[k])}</s> → <b>{show(k, r.new?.[k])}</b>
                    </li>
                  ))}
                  {photo && <li>Фото заменено</li>}
                </ul>
              ) : (
                snap &&
                r.tbl === 'models' && (
                  <p className="mut">
                    Цена {show('price', snap.price)} · на складе {String(snap.stock)} шт. · продано {String(snap.sold)} шт.
                  </p>
                )
              )}
              {r.op !== 'UPDATE' && snap && r.tbl === 'entries' && (
                <p className="mut">
                  {show('sum', snap.sum)} · {String(snap.date)}
                </p>
              )}
            </div>
          )
        })}
      </div>
    </section>
  )
}
