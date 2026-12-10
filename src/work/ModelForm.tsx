import type { FormEvent } from 'react'
import { useStore } from '../store'
import type { Model } from '../types'
import { newId, resizePhoto } from '../utils'

type Props = { model?: Model; defaultInvestor?: number | null; onDone: () => void }

export function ModelForm({ model: m, defaultInvestor = null, onDone }: Props) {
  const { state, update } = useStore()

  const submit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    const f = new FormData(e.currentTarget)
    const str = (k: string) => String(f.get(k) ?? '').trim()
    const file = f.get('img') as File | null
    const img = file && file.size ? await resizePhoto(file) : ''
    const data = {
      investorId: str('investorId') ? Number(str('investorId')) : null,
      name: str('name'),
      size: str('size'),
      variant: str('variant'),
      note: str('note'),
      price: Number(str('price')),
      cost: str('cost') === '' ? null : Number(str('cost')),
      stock: Number(str('stock')) || 0,
      sold: Number(str('sold')) || 0,
    }

    if (!m) {
      update(
        (d) =>
          void d.models.push({
            id: newId(),
            ...data,
            img,
            revenue: data.sold * data.price,
            cogs: data.sold * (data.cost ?? 0),
          }),
        'Модель добавлена',
      )
    } else {
      update((d) => {
        const x = d.models.find((y) => y.id === m.id)!
        if (data.price !== x.price) x.oldPrice = x.price
        // если вручную поменяли «продано» — досчитываем доход и себестоимость по текущей цене
        const diff = data.sold - x.sold
        x.revenue += diff * data.price
        x.cogs += diff * (data.cost ?? 0)
        Object.assign(x, data)
        if (img) x.img = img
      }, 'Модель сохранена')
    }
    onDone()
  }

  const remove = () => {
    if (!m) return
    update((d) => void (d.models = d.models.filter((x) => x.id !== m.id)), 'Модель удалена')
    onDone()
  }

  return (
    <form className="c" onSubmit={submit}>
      <b>{m ? 'Изменить модель' : 'Новая модель'}</b>
      <label className="fl">
        Инвестор
        <select className="in" name="investorId" defaultValue={String((m ? m.investorId : defaultInvestor) ?? '')}>
          {state.investors.map((i) => (
            <option key={i.id} value={i.id}>
              {i.name}
            </option>
          ))}
          <option value="">Без инвестора</option>
        </select>
      </label>
      <label className="fl">
        Фото
        <input className="in" type="file" name="img" accept="image/*" />
      </label>
      <label className="fl">
        Название
        <input className="in" name="name" defaultValue={m?.name} placeholder="806HLG" required autoFocus />
      </label>
      <div className="two">
        <label className="fl">
          Размер
          <input className="in" name="size" defaultValue={m?.size} placeholder="90/90" required />
        </label>
        <label className="fl">
          Цвет / вариант
          <input className="in" name="variant" defaultValue={m?.variant} placeholder="Белый поддон" />
        </label>
      </div>
      <label className="fl">
        Особенность
        <input className="in" name="note" defaultValue={m?.note} placeholder="Тахорат жомраги бор" />
      </label>
      <div className="two">
        <label className="fl">
          Цена, $
          <input className="in" name="price" type="number" min="0" defaultValue={m?.price} required />
        </label>
        <label className="fl">
          Себестоимость, $
          <input className="in" name="cost" type="number" min="0" defaultValue={m?.cost ?? ''} />
        </label>
      </div>
      <div className="two">
        <label className="fl">
          На складе, шт.
          <input className="in" name="stock" type="number" min="0" defaultValue={m?.stock ?? 0} />
        </label>
        <label className="fl">
          Продано, шт.
          <input className="in" name="sold" type="number" min="0" defaultValue={m?.sold ?? 0} />
        </label>
      </div>
      <div className="acts">
        <button className="sell">Сохранить</button>
        <button type="button" className="ghost" onClick={onDone}>
          Отмена
        </button>
        {m && (
          <button type="button" className="ghost del" onClick={remove}>
            Удалить
          </button>
        )}
      </div>
    </form>
  )
}
