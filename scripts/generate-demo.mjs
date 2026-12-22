// Пересобирает demo/*.csv и demo/catalog.json. Генератор случайных чисел с фиксированным зерном:
// одинаковый запуск даёт одинаковые файлы.
import { writeFileSync } from 'node:fs'

const LAST_DAY = Date.UTC(2026, 11, 21)
const DAYS = 90
const DAY_MS = 86_400_000

let state = 20261221
const random = () => {
  state = (state + 0x6d2b79f5) | 0
  let value = Math.imul(state ^ (state >>> 15), 1 | state)
  value = (value + Math.imul(value ^ (value >>> 7), 61 | value)) ^ value
  return ((value ^ (value >>> 14)) >>> 0) / 4294967296
}

// ozon и wb: цена, заказов в день, комиссия, логистика за заказ, доля возвратов, реклама в день, хранение в день
const products = [
  ['KTC-001', 'Набор контейнеров для еды, 10 шт.', 'Кухня', 520, [1490, 6, 0.17, 92, 0.03, 420, 60], [1390, 7, 0.19, 78, 0.04, 510, 45]],
  ['KTC-002', 'Сковорода с антипригарным покрытием, 28 см', 'Кухня', 980, [2490, 3, 0.17, 135, 0.05, 380, 70], [2390, 3, 0.19, 118, 0.06, 350, 55]],
  ['KTC-003', 'Термокружка стальная, 450 мл', 'Кухня', 410, [1190, 5, 0.16, 74, 0.04, 300, 25], [1150, 6, 0.19, 66, 0.05, 340, 20]],
  ['KTC-004', 'Весы кухонные электронные', 'Кухня', 390, [890, 4, 0.15, 71, 0.06, 900, 20], [870, 3, 0.18, 64, 0.07, 610, 18]],
  ['HOM-001', 'Органайзер для белья, 3 шт.', 'Дом', 310, [990, 5, 0.18, 81, 0.04, 260, 40], [940, 6, 0.2, 70, 0.05, 280, 35]],
  ['HOM-002', 'Кашпо напольное, 40 см', 'Дом', 890, [1890, 2, 0.18, 540, 0.06, 150, 210], [1790, 2, 0.2, 495, 0.08, 160, 190]],
  ['HOM-003', 'Лампа настольная светодиодная', 'Дом', 760, [2190, 3, 0.15, 98, 0.05, 330, 45], [1540, 4, 0.21, 235, 0.09, 890, 60]],
  ['HOM-004', 'Плед флисовый, 150×200 см', 'Дом', 540, [1590, 4, 0.18, 104, 0.05, 310, 65], [1490, 5, 0.2, 96, 0.06, 330, 55]],
  ['CLT-001', 'Халат махровый женский', 'Одежда', 1150, [3290, 2, 0.19, 128, 0.16, 280, 50], [3190, 4, 0.21, 112, 0.24, 420, 45]],
  ['CLT-002', 'Носки хлопковые, 10 пар', 'Одежда', 280, [890, 6, 0.18, 68, 0.02, 190, 15], [850, 9, 0.2, 58, 0.02, 240, 12]],
  ['PET-001', 'Лежанка для кошек', 'Питомцы', 830, [1690, 2, 0.17, 210, 0.05, 170, 95], [1640, 2, 0.19, 190, 0.06, 180, 85]],
  ['PET-002', 'Игровой набор для кошек, 7 предметов', 'Питомцы', null, [790, 3, 0.17, 62, 0.03, 120, 12], [750, 4, 0.19, 56, 0.03, 140, 10]],
].map(([sku, name, category, cost, ozon, wb], index) => ({ sku, name, category, cost, ozon, wb, nmId: String(184500120 + index * 7919) }))

const isoDate = (time) => new Date(time).toISOString().slice(0, 10)
const round = (rubles) => Math.round(rubles * 100) / 100
const spread = (value, share) => round(value * (1 - share + random() * share * 2))

const buildRows = (field, idPrefix, days) => {
  const rows = []
  let counter = 0
  days.forEach((time, dayIndex) => {
    // Спрос растёт к декабрю, а в выходные чуть выше
    const season = 0.8 + (dayIndex / DAYS) * 0.45
    const weekend = [0, 6].includes(new Date(time).getUTCDay()) ? 1.2 : 1
    for (const product of products) {
      const [price, orders, commission, logistics, returns, advertising, storage] = product[field]
      const sku = field === 'ozon' ? product.sku : product.nmId
      const count = Math.floor(orders * season * weekend * (0.6 + random() * 0.8) + random())
      for (let order = 0; order < count; order += 1) {
        counter += 1
        const id = `${idPrefix}-${String(counter).padStart(6, '0')}`
        const quantity = random() < 0.08 ? 2 : 1
        const amount = spread(price * quantity, 0.05)
        const fee = round(amount * commission)
        rows.push({ id, time, sku, kind: 'sale', quantity, amount, fee, delivery: spread(logistics, 0.15) })
        const returnTime = time + (3 + Math.floor(random() * 8)) * DAY_MS
        if (random() < returns && returnTime <= days.at(-1)) {
          rows.push({ id, time: returnTime, sku, kind: 'return', quantity, amount, fee, delivery: spread(logistics * 0.7, 0.15) })
        }
      }
      const suffix = `${isoDate(time).replaceAll('-', '')}-${product.sku}`
      rows.push({ id: `ADS-${suffix}`, time, sku, kind: 'ads', quantity: 0, amount: spread(advertising, 0.25), fee: 0, delivery: 0 })
      rows.push({ id: `STR-${suffix}`, time, sku, kind: 'storage', quantity: 0, amount: spread(storage, 0.1), fee: 0, delivery: 0 })
    }
  })
  return rows.sort((left, right) => left.time - right.time)
}

const comma = (value) => value.toFixed(2).replace('.', ',')
const ruDate = (time) => isoDate(time).split('-').reverse().join('.')

const toOzon = (rows) => {
  const kinds = { sale: 'Доставка покупателю', return: 'Возврат', ads: 'Продвижение', storage: 'Размещение' }
  return [
    'Номер отправления;Дата начисления;Артикул;Тип начисления;Количество;Сумма;Комиссия;Логистика',
    ...rows.map((row) => [row.id, ruDate(row.time), row.sku, kinds[row.kind], row.quantity, comma(row.amount), comma(row.fee), comma(row.delivery)].join(';')),
  ]
}

const toWildberries = (rows) => {
  const kinds = { sale: 'Продажа', return: 'Возврат', ads: 'Реклама', storage: 'Хранение' }
  return [
    'srid,rr_dt,nm_id,doc_type_name,quantity,retail_amount,commission_rub,delivery_rub',
    ...rows.map((row) => [row.id, isoDate(row.time), row.sku, kinds[row.kind], row.quantity, row.amount.toFixed(2), row.fee.toFixed(2), row.delivery.toFixed(2)].join(',')),
  ]
}

const save = (name, lines, directory = 'demo') => writeFileSync(new URL(`../${directory}/${name}`, import.meta.url), `${lines.join('\n')}\n`)
const days = Array.from({ length: DAYS }, (_, index) => LAST_DAY - (DAYS - 1 - index) * DAY_MS)
const nextDay = [LAST_DAY + DAY_MS]

const ozonRows = buildRows('ozon', 'OZ', days)
save('ozon.csv', toOzon(ozonRows))
save('wildberries.csv', toWildberries(buildRows('wb', 'WB', days)))

// Файл для ручной проверки импорта: новый день, исправление старой строки и три ошибки
const corrected = ozonRows.findLast((row) => row.kind === 'sale')
const SAMPLES = 'web/public/samples'
save('ozon-22-12.csv', [
  ...toOzon([...buildRows('ozon', 'OZ-2212', nextDay), { ...corrected, delivery: corrected.delivery + 40 }]),
  'OZ-2212-900001;22.12.2026;ABC-999;Доставка покупателю;1;990,00;168,30;80,00',
  'OZ-2212-900002;2026-12-22;KTC-001;Доставка покупателю;1;1490,00;253,30;92,00',
  'OZ-2212-900003;22.12.2026;KTC-001;Доставка покупателю;0;1490,00;253,30;92,00',
], SAMPLES)
save('wildberries-22-12.csv', toWildberries(buildRows('wb', 'WB-2212', nextDay)), SAMPLES)

const firstDay = isoDate(days[0])
save('catalog.json', [JSON.stringify(products.map(({ sku, name, category, cost, nmId }) => ({
  sku, name, category,
  listings: [{ marketplace: 'ozon', externalSku: sku }, { marketplace: 'wildberries', externalSku: nmId }],
  // С 1 декабря закупка подорожала: прибыль за ноябрь при этом не должна измениться
  costs: cost === null ? [] : [
    { effectiveFrom: firstDay, unitCostKopecks: cost * 100 },
    { effectiveFrom: '2026-12-01', unitCostKopecks: Math.round(cost * 1.06) * 100 },
  ],
})), null, 2)])
