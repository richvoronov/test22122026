// Пересобирает demo/large — большой вымышленный набор для проверки скорости и сложных случаев.
// Генератор случайных чисел с фиксированным зерном: одинаковый запуск даёт одинаковые файлы.
import { writeFileSync } from 'node:fs'

const ACQUIRING = 0.02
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

// Товары и продажи вымышлены. Уровень тарифов взят из открытых источников за 2026 год (docs/business.md):
// комиссия с логистикой и удержаниями — около половины цены. По этим категориям ставок в источниках нет.
// ozon и wb: цена, выкупов в день, комиссия, логистика за заказ, доля возвратов, реклама в день, хранение в день, доля невыкупов
const products = [
  ['KTC-001', 'Набор контейнеров для еды, 10 шт.', 'Кухня', 415, [1490, 6, 0.36, 92, 0.03, 640, 60, 0.08], [1390, 7, 0.38, 88, 0.04, 700, 45, 0.12]],
  ['KTC-002', 'Сковорода с антипригарным покрытием, 28 см', 'Кухня', 715, [2490, 3, 0.36, 135, 0.05, 560, 70, 0.09], [2390, 3, 0.38, 128, 0.06, 540, 55, 0.13]],
  ['KTC-003', 'Термокружка стальная, 450 мл', 'Кухня', 300, [1190, 5, 0.35, 74, 0.04, 430, 25, 0.08], [1150, 6, 0.38, 70, 0.05, 520, 20, 0.12]],
  ['KTC-004', 'Весы кухонные электронные', 'Кухня', 215, [890, 4, 0.33, 71, 0.06, 980, 20, 0.08], [870, 3, 0.34, 64, 0.07, 620, 18, 0.1]],
  ['HOM-001', 'Органайзер для белья, 3 шт.', 'Дом', 240, [990, 5, 0.36, 81, 0.04, 360, 40, 0.09], [940, 6, 0.38, 74, 0.05, 420, 35, 0.13]],
  ['HOM-002', 'Кашпо напольное, 40 см', 'Дом', 580, [1890, 2, 0.36, 380, 0.06, 230, 150, 0.1], [1790, 2, 0.38, 360, 0.08, 240, 140, 0.14]],
  ['HOM-003', 'Лампа настольная светодиодная', 'Дом', 540, [2190, 3, 0.34, 98, 0.05, 480, 45, 0.08], [1540, 4, 0.38, 205, 0.09, 860, 60, 0.18]],
  ['HOM-004', 'Плед флисовый, 150×200 см', 'Дом', 420, [1590, 4, 0.36, 104, 0.05, 460, 65, 0.1], [1490, 5, 0.38, 98, 0.06, 520, 55, 0.14]],
  ['CLT-001', 'Халат махровый женский', 'Одежда', 775, [3290, 2, 0.44, 128, 0.16, 420, 50, 0.3], [3190, 4, 0.435, 118, 0.24, 700, 45, 0.35]],
  ['CLT-002', 'Носки хлопковые, 10 пар', 'Одежда', 195, [890, 6, 0.43, 62, 0.02, 270, 15, 0.12], [850, 9, 0.435, 58, 0.02, 360, 12, 0.15]],
  ['PET-001', 'Лежанка для кошек', 'Питомцы', 470, [1690, 2, 0.36, 180, 0.05, 230, 85, 0.09], [1640, 2, 0.38, 172, 0.06, 240, 75, 0.13]],
  ['PET-002', 'Игровой набор для кошек, 7 предметов', 'Питомцы', null, [790, 3, 0.36, 62, 0.03, 180, 12, 0.08], [750, 4, 0.38, 58, 0.03, 210, 10, 0.12]],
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
      const [price, orders, commission, logistics, returns, advertising, storage, refusals] = product[field]
      const sku = field === 'ozon' ? product.sku : product.nmId
      const count = Math.floor(orders * season * weekend * (0.6 + random() * 0.8) + random())
      let dailySales = 0
      for (let order = 0; order < count; order += 1) {
        counter += 1
        const id = `${idPrefix}-${String(counter).padStart(6, '0')}`
        const quantity = random() < 0.08 ? 2 : 1
        const amount = spread(price * quantity, 0.05)
        const fee = round(amount * commission)
        dailySales += amount
        rows.push({ id, time, sku, kind: 'sale', quantity, amount, fee, delivery: spread(logistics, 0.15) })
        const returnTime = time + (3 + Math.floor(random() * 8)) * DAY_MS
        if (random() < returns && returnTime <= days.at(-1)) {
          rows.push({ id, time: returnTime, sku, kind: 'return', quantity, amount, fee, delivery: spread(logistics * 0.7, 0.15) })
        }
      }
      const suffix = `${isoDate(time).replaceAll('-', '')}-${product.sku}`
      rows.push({ id: `ADS-${suffix}`, time, sku, kind: 'ads', quantity: 0, amount: spread(advertising, 0.25), fee: 0, delivery: 0 })
      // Невыкуп оплачивается дважды: доставка до покупателя и обратно
      const refusedOrders = (count * refusals) / (1 - refusals)
      const otherFees = round(dailySales * ACQUIRING + refusedOrders * logistics * 1.7)
      rows.push({ id: `FEE-${suffix}`, time, sku, kind: 'other', quantity: 0, amount: otherFees, fee: 0, delivery: 0 })
      rows.push({ id: `STR-${suffix}`, time, sku, kind: 'storage', quantity: 0, amount: spread(storage, 0.1), fee: 0, delivery: 0 })
    }
  })
  return rows.sort((left, right) => left.time - right.time)
}

const comma = (value) => value.toFixed(2).replace('.', ',')
const ruDate = (time) => isoDate(time).split('-').reverse().join('.')

const toOzon = (rows) => {
  const kinds = { sale: 'Доставка покупателю', return: 'Возврат', ads: 'Продвижение', storage: 'Размещение', other: 'Прочие удержания' }
  return [
    'Номер отправления;Дата начисления;Артикул;Тип начисления;Количество;Сумма;Комиссия;Логистика',
    ...rows.map((row) => [row.id, ruDate(row.time), row.sku, kinds[row.kind], row.quantity, comma(row.amount), comma(row.fee), comma(row.delivery)].join(';')),
  ]
}

const toWildberries = (rows) => {
  const kinds = { sale: 'Продажа', return: 'Возврат', ads: 'Реклама', storage: 'Хранение', other: 'Удержание' }
  return [
    'srid,rr_dt,nm_id,doc_type_name,quantity,retail_amount,commission_rub,delivery_rub',
    ...rows.map((row) => [row.id, isoDate(row.time), row.sku, kinds[row.kind], row.quantity, row.amount.toFixed(2), row.fee.toFixed(2), row.delivery.toFixed(2)].join(',')),
  ]
}

const save = (name, lines) => writeFileSync(new URL(`../demo/large/${name}`, import.meta.url), `${lines.join('\n')}\n`)
const days = Array.from({ length: DAYS }, (_, index) => LAST_DAY - (DAYS - 1 - index) * DAY_MS)

const rowsByField = { ozon: buildRows('ozon', 'OZ', days), wb: buildRows('wb', 'WB', days) }
save('ozon.csv', toOzon(rowsByField.ozon))
save('wildberries.csv', toWildberries(rowsByField.wb))

const FIRST_PURCHASE = days[0]
const SECOND_PURCHASE = Date.UTC(2026, 10, 5)
const THIRD_PURCHASE = Date.UTC(2026, 11, 1)

// Три закупки, каждая дороже прежней. Запаса хватает с избытком, кроме товара без цены закупки: его последняя партия
// меньше спроса, поэтому часть продаж остаётся без поступления
const buildReceipts = ({ sku, nmId, cost }) => {
  const getSold = (from, to) =>
    [...rowsByField.ozon, ...rowsByField.wb]
      .filter((row) => (row.sku === sku || row.sku === nmId) && row.kind === 'sale' && row.time >= from && row.time < to)
      .reduce((sum, row) => sum + row.quantity, 0)
  const price = cost ?? 190
  const lastBatchShare = cost === null ? 0.6 : 1.3
  return [
    [FIRST_PURCHASE, getSold(FIRST_PURCHASE, SECOND_PURCHASE) * 1.05, price],
    [SECOND_PURCHASE, getSold(SECOND_PURCHASE, THIRD_PURCHASE) * 1.05, price * 1.03],
    [THIRD_PURCHASE, getSold(THIRD_PURCHASE, LAST_DAY + DAY_MS) * lastBatchShare, price * 1.06],
  ].map(([time, quantity, unitCost]) => ({
    date: isoDate(time),
    quantity: Math.ceil(quantity),
    unitCostKopecks: Math.round(unitCost) * 100,
  }))
}

save('catalog.json', [JSON.stringify(products.map((product) => ({
  sku: product.sku, name: product.name, category: product.category,
  listings: [{ marketplace: 'ozon', externalSku: product.sku }, { marketplace: 'wildberries', externalSku: product.nmId }],
  receipts: buildReceipts(product),
})), null, 2)])
