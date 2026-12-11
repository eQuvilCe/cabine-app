import type { Currency } from './types'

export const iso = (d: Date) =>
  `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`

export const daysAgo = (n: number) => {
  const d = new Date()
  d.setDate(d.getDate() - n)
  return iso(d)
}

export const today = () => daysAgo(0)

export const dayName = (d: string) => {
  if (d === today()) return 'Сегодня'
  if (d === daysAgo(1)) return 'Вчера'
  return new Date(d + 'T12:00').toLocaleDateString('ru-RU', { day: 'numeric', month: 'long', weekday: 'short' })
}

export const sumBy = <T,>(arr: T[], f: (x: T) => number) => arr.reduce((a, x) => a + f(x), 0)

/** Сумы коротко: 43,1 млн сум · 860 тыс сум */
const compactSum = (x: number) => {
  const f = (n: number) => n.toLocaleString('ru-RU', { maximumFractionDigits: 1 })
  if (x >= 1e9) return f(x / 1e9) + ' млрд сум'
  if (x >= 1e6) return f(x / 1e6) + ' млн сум'
  if (x >= 1e3) return Math.round(x / 1e3).toLocaleString('ru-RU') + ' тыс сум'
  return Math.round(x) + ' сум'
}

/** Личные расходы всегда в сумах: 54 000 сум */
export const formatSum = (v: number) => (v < 0 ? '−' : '') + Math.abs(Math.round(v)).toLocaleString('ru-RU') + ' сум'
/** То же коротко — для плиток сверху: 54 тыс сум */
export const formatSumShort = (v: number) => (v < 0 ? '−' : '') + compactSum(Math.abs(v))

export const formatMoney = (v: number, currency: Currency, rate: number) => {
  const sign = v < 0 ? '−' : ''
  if (currency === 'uzs') return sign + compactSum(Math.abs(v * rate))
  return sign + '$' + Math.abs(Math.round(v)).toLocaleString('ru-RU')
}

/** Уменьшает фото до 400px по большей стороне и возвращает data URL */
export const resizePhoto = (file: File) =>
  new Promise<string>((resolve) => {
    const im = new Image()
    im.onload = () => {
      const k = 400 / Math.max(im.width, im.height)
      const c = document.createElement('canvas')
      c.width = im.width * k
      c.height = im.height * k
      c.getContext('2d')!.drawImage(im, 0, 0, c.width, c.height)
      resolve(c.toDataURL('image/jpeg', 0.75))
    }
    im.onerror = () => resolve('')
    im.src = URL.createObjectURL(file)
  })

export const newId = () => Date.now() + Math.floor(Math.random() * 1000)
