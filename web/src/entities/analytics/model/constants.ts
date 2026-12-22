import type { Marketplace, ProductSignal } from './types.ts'

export const MARKETPLACE_NAME: Record<Marketplace, string> = {
  ozon: 'Ozon',
  wildberries: 'Wildberries',
}

export const SIGNAL_NAME: Record<ProductSignal, string> = {
  missingCost: 'Нет себестоимости',
  loss: 'Убыток',
  marketplaceLoss: 'Убыток на площадке',
  lowMargin: 'Низкая маржа',
  highReturns: 'Много возвратов',
  highAdvertising: 'Дорогая реклама',
}
