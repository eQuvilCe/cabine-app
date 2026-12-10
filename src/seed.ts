import type { Entry, State } from './types'
import { daysAgo } from './utils'

/** Пример данных: цены и остатки — из прайса, остальное — для примера */
export function seed(): State {
  const entries: Entry[] = []
  let id = 1
  const add = (n: number, type: Entry['type'], sum: number, who: string, why: string) =>
    entries.push({ id: id++, type, sum, who, why, date: daysAgo(n) })
  add(13, 'in', 800, 'Магазин', 'зарплата')
  add(12, 'out', 25, 'Себе', 'обед')
  add(11, 'out', 40, 'Себе', 'такси')
  add(10, 'out', 120, 'Маме', 'на расходы')
  add(9, 'out', 18, 'Себе', 'обед')
  add(8, 'out', 60, 'Дом', 'коммуналка')
  add(7, 'in', 150, 'Магазин', 'процент с продаж')
  add(6, 'out', 35, 'Друзьям', 'кафе')
  add(5, 'out', 15, 'Себе', 'телефон')
  add(4, 'out', 90, 'Себе', 'одежда')
  add(3, 'out', 22, 'Дом', 'продукты')
  add(2, 'out', 50, 'Брату', 'в долг')
  add(1, 'in', 120, 'Магазин', 'процент с продаж')
  add(1, 'out', 30, 'Машина', 'бензин')
  add(0, 'out', 14, 'Себе', 'обед')
  add(0, 'out', 45, 'Маме', 'лекарства')

  const tahorat = 'Тахорат жомраги бор'
  return {
    shop: 'Душевые кабины',
    currency: 'usd',
    rate: 12900,
    investors: [
      { id: 1, name: 'Инвестор 1' },
      { id: 2, name: 'Инвестор 2' },
      { id: 3, name: 'Инвестор 3' },
    ],
    models: [
      { id: 1, investorId: 1, name: 'Lemans', variant: 'Белый поддон', size: '90/90', note: tahorat, img: '/cabins/1.jpg', price: 240, cost: 165, stock: 5, sold: 2, revenue: 480, cogs: 330 },
      { id: 2, investorId: 1, name: 'Lemans', variant: 'Чёрный поддон', size: '90/90', note: tahorat, img: '/cabins/2.jpg', price: 240, cost: 170, stock: 0, sold: 3, revenue: 720, cogs: 510 },
      { id: 3, investorId: 1, name: 'Lemans', variant: 'Чёрный поддон', size: '100/100', note: tahorat, img: '/cabins/2.jpg', price: 250, cost: 178, stock: 0, sold: 4, revenue: 1000, cogs: 712 },
      { id: 4, investorId: 2, name: '109G', variant: '', size: '120/80', note: '', img: '/cabins/3.jpg', price: 400, cost: 285, stock: 15, sold: 1, revenue: 400, cogs: 285 },
      { id: 5, investorId: 3, name: '806HLG', variant: '', size: '90/90', note: '', img: '/cabins/4.jpg', price: 370, cost: 260, stock: 10, sold: 2, revenue: 740, cogs: 520 },
      { id: 6, investorId: 3, name: '806HLG', variant: '', size: '100/100', note: '', img: '/cabins/4.jpg', price: 380, cost: 268, stock: 20, sold: 0, revenue: 0, cogs: 0 },
    ],
    overrides: {},
    entries,
  }
}
