import { useEffect, useState } from 'react'

type PromptEvent = Event & { prompt: () => Promise<void>; userChoice: Promise<{ outcome: string }> }

// Chrome присылает событие «можно установить» один раз и рано — ловим сразу при загрузке
let saved: PromptEvent | null = null
const subs = new Set<() => void>()
window.addEventListener('beforeinstallprompt', (e) => {
  e.preventDefault()
  saved = e as PromptEvent
  subs.forEach((f) => f())
})
window.addEventListener('appinstalled', () => {
  saved = null
  subs.forEach((f) => f())
})

const installed = () =>
  matchMedia('(display-mode: standalone)').matches || (navigator as { standalone?: boolean }).standalone === true
const isIOS = () => /iPhone|iPad|iPod/.test(navigator.userAgent) || (/Mac/.test(navigator.userAgent) && navigator.maxTouchPoints > 1)

/** Кнопка «Установить приложение»: на Android/компьютере — в один клик, на iPhone — короткая подсказка */
export function InstallButton() {
  const [, tick] = useState(0)
  const [hint, setHint] = useState(false)

  useEffect(() => {
    const f = () => tick((n) => n + 1)
    subs.add(f)
    return () => void subs.delete(f)
  }, [])

  if (installed()) return null

  const click = async () => {
    if (saved) {
      const e = saved
      await e.prompt()
      const { outcome } = await e.userChoice
      if (outcome === 'accepted') saved = null
      tick((n) => n + 1)
    } else setHint((h) => !h)
  }

  return (
    <div className="inst">
      <button type="button" className="sell" onClick={click}>
        📲 Установить приложение
      </button>
      {hint && (
        <p className="mut">
          {isIOS() ? (
            <>
              Нажмите <b>«Поделиться»</b> (квадрат со стрелкой ⬆︎) → <b>«На экран Домой»</b> → <b>«Добавить»</b>.
            </>
          ) : (
            <>
              Нажмите <b>⋮</b> в углу браузера → <b>«Установить приложение»</b> или <b>«Добавить на главный экран»</b>.
            </>
          )}
        </p>
      )}
    </div>
  )
}
