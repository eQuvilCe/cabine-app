import { useState } from 'react'
import { Pencil } from '../components/Pencil'
import { useMoney, useStore } from '../store'
import type { Entry, EntryType } from '../types'
import { dayName, sumBy, today } from '../utils'

/** Все записи за период, сгруппированные по дням; каждую можно поправить карандашом */
export function History({ entries }: { entries: Entry[] }) {
  const { update } = useStore()
  const money = useMoney()
  const [editing, setEditing] = useState<number | null>(null)
  const days = [...new Set(entries.map((x) => x.date))].sort().reverse()

  if (!days.length)
    return (
      <div className="box">
        <p className="mut">За этот период записей нет</p>
      </div>
    )

  return (
    <div className="box">
      {days.map((d) => {
        const x = entries.filter((e) => e.date === d)
        const a = sumBy(x.filter((e) => e.type === 'in'), (e) => e.sum)
        const b = sumBy(x.filter((e) => e.type === 'out'), (e) => e.sum)
        return (
          <div key={d}>
            <div className="day">
              {dayName(d)}
              <span>
                {a > 0 && <span className="inc">+{money(a)}</span>}
                {a > 0 && b > 0 && ' · '}
                {b > 0 && <span className="out">−{money(b)}</span>}
              </span>
            </div>
            {x.map((f) =>
              editing === f.id ? (
                <form
                  key={f.id}
                  className="ef"
                  onSubmit={(e) => {
                    e.preventDefault()
                    const v = new FormData(e.currentTarget)
                    update((s) => {
                      Object.assign(s.entries.find((y) => y.id === f.id)!, {
                        type: v.get('type') as EntryType,
                        sum: Number(v.get('sum')),
                        who: String(v.get('who')).trim(),
                        why: String(v.get('why')).trim(),
                        date: String(v.get('date')) || today(),
                      })
                    }, 'Запись изменена')
                    setEditing(null)
                  }}
                >
                  <select className="in" name="type" defaultValue={f.type}>
                    <option value="out">Ушло</option>
                    <option value="in">Пришло</option>
                  </select>
                  <input className="in" name="sum" type="number" defaultValue={f.sum} required />
                  <input className="in" name="who" defaultValue={f.who} placeholder="На кого" />
                  <input className="in" name="why" defaultValue={f.why} placeholder="За что" />
                  <input className="in" name="date" type="date" defaultValue={f.date} />
                  <button className="sell">OK</button>
                  <button
                    type="button"
                    className="pen del"
                    aria-label="Удалить"
                    onClick={() => {
                      update((s) => void (s.entries = s.entries.filter((y) => y.id !== f.id)), 'Запись удалена')
                      setEditing(null)
                    }}
                  >
                    ✕
                  </button>
                </form>
              ) : (
                <div className="er" key={f.id}>
                  <span>
                    <b style={{ fontWeight: 600 }}>{f.who || 'Без имени'}</b>
                    {f.why && <span className="mut"> — {f.why}</span>}
                  </span>
                  <span>
                    <b className={f.type === 'in' ? 'inc' : 'out'}>
                      {f.type === 'in' ? '+' : '−'}
                      {money(f.sum)}
                    </b>
                    <Pencil label="запись" onClick={() => setEditing(f.id)} />
                  </span>
                </div>
              ),
            )}
          </div>
        )
      })}
    </div>
  )
}
