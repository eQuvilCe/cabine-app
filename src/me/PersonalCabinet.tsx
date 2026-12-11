import { useState } from 'react'
import { Kpi } from '../components/Kpi'
import { useStore } from '../store'
import type { Entry, EntryType } from '../types'
import { daysAgo, formatSum, formatSumShort, newId, sumBy, today } from '../utils'
import { DayChart } from './DayChart'
import { History } from './History'

export type Period = 1 | 7 | 30

/** Готовые варианты «На кого» — всегда в списке, даже без записей */
const WHO_PRESETS = [
  'SKLAD',
  'RASXODLARIM',
  'ASILBEK',
  'EZOZA',
  'ABDURAXMON',
  'ONAMLAGA',
  'ADAMLAGA',
  'DILMURODGA',
]

const periodLabel = (p: Period) => (p === 1 ? 'сегодня' : p === 7 ? 'за 7 дней' : 'за 30 дней')

function inPeriod(entries: Entry[], p: Period) {
  const from = daysAgo(p - 1)
  const to = today()
  return entries.filter((x) => x.date >= from && x.date <= to)
}

const total = (arr: Entry[], type: EntryType) => sumBy(arr.filter((x) => x.type === type), (x) => x.sum)

export function PersonalKpis({ period }: { period: Period }) {
  const { state } = useStore()
  const F = inPeriod(state.entries, period)
  const T = inPeriod(state.entries, 1)
  const pl = periodLabel(period)
  return (
    <>
      <Kpi label={`Пришло ${pl}`} value={total(F, 'in')} format={formatSumShort} />
      <Kpi label={`Ушло ${pl}`} value={total(F, 'out')} format={formatSumShort} />
      <Kpi label={`Осталось ${pl}`} value={total(F, 'in') - total(F, 'out')} format={formatSumShort} />
      <Kpi label="Сегодня ушло" value={total(T, 'out')} sub={`пришло ${formatSumShort(total(T, 'in'))}`} format={formatSumShort} big />
    </>
  )
}

type Props = { period: Period; setPeriod: (p: Period) => void }

export function PersonalCabinet({ period, setPeriod }: Props) {
  const { state, update } = useStore()
  const money = formatSum
  const [type, setType] = useState<EntryType>('out')
  const F = inPeriod(state.entries, period)
  const out = total(F, 'out')
  const names = [...new Set([...WHO_PRESETS, ...state.entries.map((e) => e.who).filter(Boolean)])]

  // группируем расходы: человек → сумма и причины
  const people = new Map<string, { sum: number; reasons: Map<string, number> }>()
  for (const x of F.filter((e) => e.type === 'out')) {
    const who = x.who || 'Без имени'
    const why = (x.why || 'без причины').toLowerCase()
    const p = people.get(who) ?? { sum: 0, reasons: new Map() }
    p.sum += x.sum
    p.reasons.set(why, (p.reasons.get(why) ?? 0) + x.sum)
    people.set(who, p)
  }
  const list = [...people.entries()].sort((a, b) => b[1].sum - a[1].sum)
  const max = list[0]?.[1].sum || 1
  const pl = periodLabel(period)

  return (
    <section>
      <h2>Записать</h2>
      <form
        className="c add2"
        onSubmit={(e) => {
          e.preventDefault()
          const form = e.currentTarget
          const f = new FormData(form)
          const entry: Entry = {
            id: newId(),
            type,
            sum: Number(f.get('sum')),
            who: String(f.get('who')).trim(),
            why: String(f.get('why')).trim(),
            date: today(),
          }
          update((d) => void d.entries.push(entry), type === 'in' ? 'Записано: пришло' : 'Записано: ушло')
          form.reset()
        }}
      >
        <div className="tg">
          <button type="button" className={`o${type === 'out' ? ' on' : ''}`} onClick={() => setType('out')}>
            Ушло
          </button>
          <button type="button" className={`i${type === 'in' ? ' on' : ''}`} onClick={() => setType('in')}>
            Пришло
          </button>
        </div>
        <input className="in" name="sum" type="number" min="1" placeholder="Сколько сум" required />
        <input className="in" name="who" list="who-list" placeholder={type === 'out' ? 'На кого (Маме, Себе…)' : 'От кого'} required />
        <input className="in" name="why" placeholder="За что (продукты, такси…)" />
        <button className="sell">Добавить</button>
      </form>
      <datalist id="who-list">
        {names.map((n) => (
          <option key={n} value={n} />
        ))}
      </datalist>

      <h2>
        На кого уходят деньги
        <span className="chips" style={{ margin: 0 }}>
          {([1, 7, 30] as Period[]).map((p) => (
            <button key={p} className={`chip${period === p ? ' on' : ''}`} onClick={() => setPeriod(p)}>
              {p === 1 ? 'Сегодня' : `${p} дней`}
            </button>
          ))}
        </span>
      </h2>
      <div className="c">
        {list.length ? (
          <>
            <p className="sumline">
              {pl[0].toUpperCase() + pl.slice(1)} ушло <b className="out">{money(out)}</b>. Больше всего — на <b>{list[0][0]}</b>.
            </p>
            {list.map(([who, p]) => (
              <div className="pe" key={who}>
                <div className="top">
                  <b>{who}</b>
                  <span className="out">{money(p.sum)}</span>
                </div>
                <div className="ln">
                  <i style={{ width: `${Math.max(3, (p.sum / max) * 100)}%` }} />
                </div>
                <div className="why">
                  {[...p.reasons.entries()]
                    .sort((a, b) => b[1] - a[1])
                    .map(([r, v]) => (
                      <span key={r}>
                        {r} — {money(v)}
                      </span>
                    ))}
                </div>
              </div>
            ))}
          </>
        ) : (
          <p className="mut">За этот период ничего не потрачено</p>
        )}
      </div>

      <DayChart entries={state.entries} />

      <h2>Все записи</h2>
      <History entries={F} />
    </section>
  )
}
