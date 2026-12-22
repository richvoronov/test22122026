import { formatRubles, formatShare } from '#shared/lib/format.ts'

import { MARKETPLACE_NAME } from './constants.ts'
import type { Pnl, Product, ProductSignal } from './types.ts'

const getLargestExpense = (pnl: Pnl): string => {
  const expenses = [
    { name: 'себестоимость', amount: pnl.costOfGoods },
    { name: 'комиссия', amount: pnl.commission },
    { name: 'логистика', amount: pnl.logistics },
    { name: 'реклама', amount: pnl.advertising },
    { name: 'хранение', amount: pnl.storage },
  ].toSorted((left, right) => right.amount - left.amount)

  return expenses
    .slice(0, 2)
    .map(({ name, amount }) =>
      pnl.revenue > 0 ? `${name} — ${formatShare(amount / pnl.revenue)}` : name,
    )
    .join(', ')
}

const explainMarketplaceLoss = ({ marketplaces }: Product): string =>
  marketplaces
    .filter(({ pnl }) => pnl.profit !== null && pnl.profit < 0)
    .map(
      ({ marketplace, pnl }) =>
        `На ${MARKETPLACE_NAME[marketplace]} товар теряет ${formatRubles(Math.abs(pnl.profit ?? 0))}, хотя в целом прибылен. Больше всего забирают: ${getLargestExpense(pnl)} выручки.`,
    )
    .join(' ')

export const explainSignal = (signal: ProductSignal, product: Product): string => {
  const { pnl } = product
  switch (signal) {
    case 'missingCost':
      return 'Прибыль неизвестна. Внесите себестоимость с даты первых продаж.'
    case 'loss':
      return `Товар теряет ${formatRubles(Math.abs(pnl.profit ?? 0))}. Больше всего забирают: ${getLargestExpense(pnl)} выручки.`
    case 'marketplaceLoss':
      return explainMarketplaceLoss(product)
    case 'lowMargin':
      return `Маржа ${formatShare(pnl.margin)} — ниже 10 %. Больше всего забирают: ${getLargestExpense(pnl)} выручки.`
    case 'highReturns':
      return `Возвращают ${formatShare(pnl.returnRate)} проданного, порог — 15 %. Логистику возвратов оплачиваем мы.`
    case 'highAdvertising':
      return `Реклама забирает ${formatShare(pnl.advertisingShare)} выручки, порог — 20 %.`
  }
}
