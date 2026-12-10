import { useRef, useState } from 'react'
import { useMoney } from '../store'
import type { Entry } from '../types'
import { dayName, daysAgo, sumBy, today } from '../utils'

/** Столбики «пришло / ушло» за последние 14 дней с подсказкой при наведении */
export function DayChart({ entries }: { entries: Entry[] }) {
  const money = useMoney()
  const box = useRef<HTMLDivElement>(null)
  const tip = useRef<HTMLDivElement>(null)
  const [hover, setHover] = useState<number | null>(null)
  const [left, setLeft] = useState(0)

  const days = Array.from({ length: 14 }, (_, i) => {
    const d = daysAgo(13 - i)
    const x = entries.filter((e) => e.date === d)
    return {
      d,
      a: sumBy(x.filter((e) => e.type === 'in'), (e) => e.sum),
      b: sumBy(x.filter((e) => e.type === 'out'), (e) => e.sum),
    }
  })
  const max = Math.max(1, ...days.map((x) => Math.max(x.a, x.b)))

  const show = (i: number, el: HTMLElement) => {
    setHover(i)
    // ставим подсказку над столбиком, не вылезая за края графика
    requestAnimationFrame(() => {
      const W = box.current?.clientWidth ?? 0
      const w = tip.current?.offsetWidth ?? 0
      const center = el.offsetLeft + el.offsetWidth / 2
      setLeft(Math.min(Math.max(0, center - w / 2), W - w))
    })
  }
  const h = hover != null ? days[hover] : null

  return (
    <div className="c" style={{ marginTop: 14 }}>
      <h3>По дням</h3>
      <div className="lg">
        <span>
          <i style={{ background: 'var(--pos)' }} />
          пришло
        </span>
        <span>
          <i style={{ background: 'var(--neg)' }} />
          ушло
        </span>
      </div>
      <div className="days" ref={box} onMouseLeave={() => setHover(null)}>
        <div className="tip" ref={tip} hidden={!h} style={{ left, top: -8, transform: 'translateY(-100%)' }}>
          {h && (
            <>
              <b>{dayName(h.d)}</b>
              <span className="g">Пришло: +{money(h.a)}</span>
              <br />
              <span className="r">Ушло: −{money(h.b)}</span>
              <br />
              Итог: {money(h.a - h.b)}
            </>
          )}
        </div>
        {days.map((x, i) => (
          <div
            key={x.d}
            className={`d${hover === i ? ' hov' : ''}`}
            onMouseEnter={(e) => show(i, e.currentTarget)}
            onClick={(e) => show(i, e.currentTarget)}
          >
            <i className="a" style={{ height: `${(x.a / max) * 100}%` }} />
            <i className="b" style={{ height: `${(x.b / max) * 100}%` }} />
          </div>
        ))}
      </div>
      <div className="dl">
        {days.map((x) => (
          <span key={x.d} className={x.d === today() ? 't' : ''}>
            {Number(x.d.slice(8))}
          </span>
        ))}
      </div>
    </div>
  )
}
