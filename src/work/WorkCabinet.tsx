import { useState } from 'react'
import { Kpi } from '../components/Kpi'
import { Pencil } from '../components/Pencil'
import { useMoney, useStore } from '../store'
import type { InvestorFilter, Model } from '../types'
import { newId, sumBy } from '../utils'
import { ModelCard } from './ModelCard'
import { ModelForm } from './ModelForm'

const matches = (m: Model, f: InvestorFilter) =>
  f === 'all' || (f === 'none' ? m.investorId == null : m.investorId === f)

export function WorkKpis({ investor }: { investor: InvestorFilter }) {
  const { state } = useStore()
  const ms = state.models.filter((m) => matches(m, investor))
  const rev = sumBy(ms, (m) => m.revenue)
  const cog = sumBy(ms, (m) => m.cogs)
  const stock = sumBy(ms, (m) => m.stock * (m.cost ?? 0))

  if (investor !== 'all') {
    const name = investor === 'none' ? 'Без инвестора' : state.investors.find((i) => i.id === investor)?.name
    return (
      <>
        <Kpi label={`Доход · ${name}`} value={rev} />
        <Kpi label="Себестоимость" value={cog} />
        <Kpi label="Товар на складе" value={stock} />
        <Kpi label="Прибыль" value={rev - cog} big />
      </>
    )
  }
  const o = state.overrides
  const r = o.rev ?? rev
  const c = o.cog ?? cog
  return (
    <>
      <Kpi label="Доход" value={r} overrideKey="rev" />
      <Kpi label="Себестоимость" value={c} overrideKey="cog" />
      <Kpi label="Товар на складе" value={stock} />
      <Kpi label="Прибыль" value={o.pro ?? r - c} overrideKey="pro" big />
    </>
  )
}

type Props = { investor: InvestorFilter; setInvestor: (f: InvestorFilter) => void }

export function WorkCabinet({ investor, setInvestor }: Props) {
  const { state, update } = useStore()
  const money = useMoney()
  const [editInv, setEditInv] = useState<number | 'new' | null>(null)
  const [editModel, setEditModel] = useState<number | 'new' | null>(null)
  const hasOrphans = state.models.some((m) => m.investorId == null)
  const ms = state.models.filter((m) => matches(m, investor))
  const title =
    investor === 'all'
      ? 'Все модели'
      : 'Модели · ' + (investor === 'none' ? 'Без инвестора' : state.investors.find((i) => i.id === investor)?.name)

  const rows: { id: number | 'none'; name: string }[] = [
    ...state.investors,
    ...(hasOrphans ? [{ id: 'none' as const, name: 'Без инвестора' }] : []),
  ]

  return (
    <section>
      <h2>Инвесторы</h2>
      <div className="chips">
        <button className={`chip${investor === 'all' ? ' on' : ''}`} onClick={() => setInvestor('all')}>
          Все
        </button>
        {rows.map((i) => (
          <button key={i.id} className={`chip${investor === i.id ? ' on' : ''}`} onClick={() => setInvestor(i.id)}>
            {i.name}
          </button>
        ))}
        <button
          className="chip dash"
          onClick={() => {
            setInvestor('all')
            setEditInv('new')
          }}
        >
          + Инвестор
        </button>
      </div>

      {investor === 'all' && (
        <div className="box scroll">
          <table>
            <thead>
              <tr>
                <th>Инвестор</th>
                <th className="n">Моделей</th>
                <th className="n">На складе</th>
                <th className="n">Продано</th>
                <th className="n">Доход</th>
                <th className="n">Прибыль</th>
                <th></th>
              </tr>
            </thead>
            <tbody>
              {rows.map((i) => {
                if (editInv === i.id)
                  return (
                    <tr key={i.id}>
                      <td colSpan={7}>
                        <InvestorForm
                          initial={i.name}
                          onSave={(name) => {
                            update((d) => void (d.investors.find((x) => x.id === i.id)!.name = name), 'Сохранено')
                            setEditInv(null)
                          }}
                          onDelete={() => {
                            update((d) => {
                              d.investors = d.investors.filter((x) => x.id !== i.id)
                              d.models.forEach((m) => {
                                if (m.investorId === i.id) m.investorId = null
                              })
                            }, 'Инвестор удалён, его товар — «Без инвестора»')
                            setEditInv(null)
                          }}
                          onCancel={() => setEditInv(null)}
                        />
                      </td>
                    </tr>
                  )
                const im = state.models.filter((m) => matches(m, i.id))
                return (
                  <tr key={i.id} className="click" onClick={() => setInvestor(i.id)}>
                    <td>
                      <b>{i.name}</b>
                    </td>
                    <td className="n">{im.length}</td>
                    <td className="n">
                      {sumBy(im, (m) => m.stock)} шт.
                      <br />
                      <span className="mut">{money(sumBy(im, (m) => m.stock * (m.cost ?? 0)))}</span>
                    </td>
                    <td className="n">{sumBy(im, (m) => m.sold)} шт.</td>
                    <td className="n">{money(sumBy(im, (m) => m.revenue))}</td>
                    <td className="n inc">{money(sumBy(im, (m) => m.revenue - m.cogs))}</td>
                    <td className="n">{i.id !== 'none' && <Pencil label="инвестора" onClick={() => setEditInv(i.id as number)} />}</td>
                  </tr>
                )
              })}
              {editInv === 'new' && (
                <tr>
                  <td colSpan={7}>
                    <InvestorForm
                      initial=""
                      onSave={(name) => {
                        const id = newId()
                        update((d) => void d.investors.push({ id, name }), 'Инвестор добавлен — теперь добавьте ему модели')
                        setEditInv(null)
                        setInvestor(id)
                      }}
                      onCancel={() => setEditInv(null)}
                    />
                  </td>
                </tr>
              )}
            </tbody>
          </table>
          <p className="mut">Нажмите на инвестора, чтобы увидеть только его товар.</p>
        </div>
      )}

      <h2>{title}</h2>
      <div className="grid">
        {ms.map((m) =>
          editModel === m.id ? (
            <ModelForm key={m.id} model={m} onDone={() => setEditModel(null)} />
          ) : (
            <ModelCard key={m.id} model={m} onEdit={() => setEditModel(m.id)} />
          ),
        )}
        {editModel === 'new' ? (
          <ModelForm defaultInvestor={typeof investor === 'number' ? investor : null} onDone={() => setEditModel(null)} />
        ) : (
          <button className="add" onClick={() => setEditModel('new')}>
            + Новая модель
          </button>
        )}
      </div>
    </section>
  )
}

type InvestorFormProps = { initial: string; onSave: (name: string) => void; onDelete?: () => void; onCancel: () => void }

function InvestorForm({ initial, onSave, onDelete, onCancel }: InvestorFormProps) {
  return (
    <form
      className="acts"
      onSubmit={(e) => {
        e.preventDefault()
        const v = String(new FormData(e.currentTarget).get('v')).trim()
        if (v) onSave(v)
      }}
    >
      <input className="in" name="v" defaultValue={initial} placeholder="Имя инвестора" autoFocus required style={{ flex: 1, minWidth: 160 }} />
      <button className="sell">{initial ? 'OK' : 'Добавить'}</button>
      {onDelete ? (
        <button type="button" className="ghost del" onClick={onDelete}>
          Удалить
        </button>
      ) : (
        <button type="button" className="ghost" onClick={onCancel}>
          Отмена
        </button>
      )}
    </form>
  )
}
