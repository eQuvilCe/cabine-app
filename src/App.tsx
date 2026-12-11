import { useEffect, useState } from 'react'
import { Header } from './components/Header'
import { Toast } from './components/Toast'
import { WorkCabinet, WorkKpis } from './work/WorkCabinet'
import { PersonalCabinet, PersonalKpis, type Period } from './me/PersonalCabinet'
import { Login } from './components/Login'
import { PasswordFooter } from './components/PasswordFooter'
import { HistoryLog } from './log/HistoryLog'
import { useStore } from './store'
import type { InvestorFilter } from './types'

export type View = 'work' | 'me' | 'log'

function useView() {
  const read = (): View => (location.hash === '#me' ? 'me' : location.hash === '#log' ? 'log' : 'work')
  const [view, setView] = useState(read)
  useEffect(() => {
    const on = () => setView(read())
    addEventListener('hashchange', on)
    return () => removeEventListener('hashchange', on)
  }, [])
  return view
}

export default function App() {
  const view = useView()
  const [investor, setInvestor] = useState<InvestorFilter>('all')
  const [period, setPeriod] = useState<Period>(30)
  const { status } = useStore()

  if (status === 'loading') return <p className="mut center">Загрузка…</p>
  if (status === 'login') return <Login />
  if (status === 'error')
    return (
      <p className="mut center">
        Нет связи с базой. <button className="ghost" onClick={() => location.reload()}>Обновить</button>
      </p>
    )

  return (
    <>
      <Header view={view}>
        {view === 'work' ? <WorkKpis investor={investor} /> : view === 'me' ? <PersonalKpis period={period} /> : null}
      </Header>
      <main className="wrap">
        {view === 'work' ? (
          <WorkCabinet investor={investor} setInvestor={setInvestor} />
        ) : view === 'me' ? (
          <PersonalCabinet period={period} setPeriod={setPeriod} />
        ) : (
          <HistoryLog />
        )}
      </main>
      <PasswordFooter />
      <Toast />
    </>
  )
}
