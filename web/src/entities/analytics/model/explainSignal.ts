import { formatPreciseShare, formatRubles, formatShare } from '#shared/lib/format.ts'

import { MARKETPLACE_NAME } from './constants.ts'
import { getPerUnit } from './getPerUnit.ts'
import type { MarketplacePnl, Pnl, Product, ProductSignal } from './types.ts'

const explainExpenses = (pnl: Pnl): string => {
  const expenses = [
    { name: 'себестоимость', amount: pnl.costOfGoods },
    { name: 'комиссия', amount: pnl.commission },
    { name: 'логистика', amount: pnl.logistics },
    { name: 'реклама', amount: pnl.advertising },
    { name: 'хранение', amount: pnl.storage },
    { name: 'прочие удержания', amount: pnl.otherFees },
  ].toSorted((left, right) => right.amount - left.amount)

  const [first, second] = expenses.slice(0, 2)
  if (!first || !second || pnl.revenue <= 0) return 'Выручки за период нет, а расходы есть.'
  const getShare = (amount: number) => formatShare(amount / pnl.revenue)
  return `Больше всего забирают: ${first.name} — ${getShare(first.amount)}, ${second.name} — ${getShare(second.amount)} выручки.`
}

const getMainDifferences = (losing: MarketplacePnl, best: MarketplacePnl): string => {
  const getGap = (
    key: 'revenue' | 'commission' | 'logistics' | 'advertising' | 'storage' | 'otherFees',
  ) => (getPerUnit(losing.pnl[key], losing.pnl) ?? 0) - (getPerUnit(best.pnl[key], best.pnl) ?? 0)

  return [
    { text: 'выручка меньше', gap: -getGap('revenue') },
    { text: 'комиссия больше', gap: getGap('commission') },
    { text: 'логистика дороже', gap: getGap('logistics') },
    { text: 'реклама дороже', gap: getGap('advertising') },
    { text: 'хранение дороже', gap: getGap('storage') },
    { text: 'прочие удержания больше', gap: getGap('otherFees') },
  ]
    .filter(({ gap }) => gap >= 100)
    .toSorted((left, right) => right.gap - left.gap)
    .slice(0, 3)
    .map(({ text, gap }) => `${text} на ${formatRubles(gap)}`)
    .join(', ')
}

const explainMarketplaceLoss = ({ marketplaces }: Product): string => {
  const [best, ...others] = marketplaces.toSorted(
    (left, right) => (right.pnl.profit ?? 0) - (left.pnl.profit ?? 0),
  )
  if (!best) return ''

  return others
    .filter(({ pnl }) => (pnl.profit ?? 0) < 0)
    .map((losing) => {
      const loss = `На ${MARKETPLACE_NAME[losing.marketplace]} товар теряет ${formatRubles(Math.abs(losing.pnl.profit ?? 0))}, хотя в сумме по площадкам прибылен.`
      const differences = getMainDifferences(losing, best)
      return differences
        ? `${loss} По сравнению с ${MARKETPLACE_NAME[best.marketplace]} на каждой штуке ${differences}.`
        : loss
    })
    .join(' ')
}

export const explainSignal = (signal: ProductSignal, product: Product): string => {
  const { pnl } = product
  switch (signal) {
    case 'shortage':
      return `Продано больше, чем поступило, на ${product.missingUnits} шт. Прибыль неизвестна: добавьте поступление с датой до этих продаж.`
    case 'unmatchedReturn':
      return `Для возврата ${product.unmatchedReturns} шт. не нашлась продажа, поэтому прибыль неизвестна. Проверьте номер и дату возврата и загружена ли сама продажа.`
    case 'loss':
      return `Товар теряет ${formatRubles(Math.abs(pnl.profit ?? 0))}. ${explainExpenses(pnl)}`
    case 'marketplaceLoss':
      return explainMarketplaceLoss(product)
    case 'lowMargin':
      return `Маржа до налогов — ${formatPreciseShare(pnl.margin)}, порог — 10 %. ${explainExpenses(pnl)}`
    case 'highReturns':
      return `Возвратов — ${formatPreciseShare(pnl.returnRate)} от продаж за период, порог — 15 %. Их логистика остаётся расходом.`
    case 'highAdvertising':
      return `Реклама забирает ${formatPreciseShare(pnl.advertisingShare)} выручки, порог — 20 %.`
  }
}
