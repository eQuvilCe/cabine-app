import { useState, type ReactNode } from 'react'
import { useStore } from '../store'
import { Pencil } from './Pencil'

type Props = { view: 'work' | 'me'; children: ReactNode }

export function Header({ view, children }: Props) {
  const { state, update } = useStore()
  const [editShop, setEditShop] = useState(false)
  const [editRate, setEditRate] = useState(false)

  return (
    <header>
      <div className="wrap">
        <div className="bar">
          <h1>
            {editShop ? (
              <form
                style={{ display: 'flex', gap: 6 }}
                onSubmit={(e) => {
                  e.preventDefault()
                  const v = String(new FormData(e.currentTarget).get('v')).trim()
                  if (v) update((d) => void (d.shop = v))
                  setEditShop(false)
                }}
              >
                <input className="in" name="v" defaultValue={state.shop} autoFocus style={{ fontSize: 18 }} />
                <button className="sell">OK</button>
              </form>
            ) : (
              <>
                {state.shop}
                <Pencil label="название" light onClick={() => setEditShop(true)} />
              </>
            )}
          </h1>

          <div className="rt">
            <div className="cur">
              <div className="sw">
                {(['usd', 'uzs'] as const).map((c) => (
                  <button key={c} className={state.currency === c ? 'on' : ''} onClick={() => update((d) => void (d.currency = c))}>
                    {c === 'usd' ? '$' : 'сум'}
                  </button>
                ))}
              </div>
              {editRate ? (
                <form
                  onSubmit={(e) => {
                    e.preventDefault()
                    const v = Number(new FormData(e.currentTarget).get('v'))
                    if (v > 0) update((d) => void (d.rate = v), 'Курс обновлён')
                    setEditRate(false)
                  }}
                >
                  1$ =<input name="v" type="number" min="1" defaultValue={state.rate} autoFocus />
                  <button className="sell" style={{ minHeight: 36 }}>
                    OK
                  </button>
                </form>
              ) : (
                <>
                  <span>1$ = {state.rate.toLocaleString('ru-RU')} сум</span>
                  <Pencil label="курс" onClick={() => setEditRate(true)} />
                </>
              )}
            </div>
            <nav className="sw">
              <a href="#work" className={view === 'work' ? 'on' : ''}>
                Рабочий кабинет
              </a>
              <a href="#me" className={view === 'me' ? 'on' : ''}>
                Личный кабинет
              </a>
            </nav>
          </div>
        </div>
        <div className="sum">{children}</div>
      </div>
    </header>
  )
}
