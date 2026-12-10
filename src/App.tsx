import { useEffect, useState } from 'react'
import { Header } from './components/Header'
import { Toast } from './components/Toast'
import { WorkCabinet, WorkKpis } from './work/WorkCabinet'
import { PersonalCabinet, PersonalKpis, type Period } from './me/PersonalCabinet'
import type { InvestorFilter } from './types'

function useView() {
  const read = () => (location.hash === '#me' ? 'me' : 'work') as 'me' | 'work'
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

  return (
    <>
      <Header view={view}>{view === 'work' ? <WorkKpis investor={investor} /> : <PersonalKpis period={period} />}</Header>
      <main className="wrap">
        {view === 'work' ? (
          <WorkCabinet investor={investor} setInvestor={setInvestor} />
        ) : (
          <PersonalCabinet period={period} setPeriod={setPeriod} />
        )}
        <p className="note">Цены и остатки — из прайса. Инвесторы, себестоимость, продажи и личные записи — для примера. Всё меняется карандашом.</p>
      </main>
      <Toast />
    </>
  )
}
