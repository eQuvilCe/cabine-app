import { Pencil } from '../components/Pencil'
import { useMoney, useStore } from '../store'
import type { Model } from '../types'

export function ModelCard({ model: m, onEdit }: { model: Model; onEdit: () => void }) {
  const { state, update } = useStore()
  const money = useMoney()
  const investor = state.investors.find((i) => i.id === m.investorId)?.name ?? 'Без инвестора'
  const profit = m.cost != null ? m.price - m.cost : null
  const change = (fn: (x: Model) => void, msg?: string) =>
    update((d) => fn(d.models.find((x) => x.id === m.id)!), msg)

  return (
    <div className="c">
      <Pencil label="модель" onClick={onEdit} />
      <div className="hd">
        {m.img ? <img className="ph" src={m.img} alt="" /> : <div className="ph">нет фото</div>}
        <div>
          <b>
            {m.name} {m.size}
          </b>
          {m.variant && <div className="mut">{m.variant}</div>}
          <span className="tag inv">{investor}</span>
          {m.note && <span className="tag">{m.note}</span>}
          <div className="mut">Продано: {m.sold} шт.</div>
        </div>
      </div>

      <div className="pp">
        <div className="f">
          <span>Цена</span>
          <b>{money(m.price)}</b>
          {m.oldPrice != null && (
            <button
              className="undo"
              onClick={() =>
                change((x) => {
                  x.price = x.oldPrice!
                  delete x.oldPrice
                }, 'Цена возвращена')
              }
            >
              ↩ было {money(m.oldPrice)}
            </button>
          )}
        </div>
        <div className="f">
          <span>Себестоимость</span>
          <b>{m.cost != null ? money(m.cost) : '—'}</b>
        </div>
      </div>

      <div className="pr">
        <span className="mut">Прибыль с 1 шт.</span>
        {profit == null ? <span className="mut">впишите себестоимость</span> : <b>{money(profit)}</b>}
      </div>

      <div className="st">
        <span className="mut">На складе</span>
        <div className="step">
          <button aria-label="Меньше" onClick={() => m.stock > 0 && change((x) => void x.stock--)}>
            −
          </button>
          <span>{m.stock} шт.</span>
          <button aria-label="Больше" onClick={() => change((x) => void x.stock++)}>
            +
          </button>
        </div>
      </div>

      <button
        className="sell"
        disabled={!m.stock}
        onClick={() =>
          change((x) => {
            x.stock--
            x.sold++
            x.revenue += x.price
            x.cogs += x.cost ?? 0
          }, `Продано: ${m.name} ${m.size} за ${money(m.price)}`)
        }
      >
        {m.stock ? 'Продано 1 шт.' : 'Нет в наличии'}
      </button>
    </div>
  )
}
