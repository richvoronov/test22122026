import type { Pnl } from './types.ts'

export const REVENUE_PARTS = [
  { key: 'profit', name: 'Прибыль', getAmount: (pnl: Pnl) => pnl.profit ?? 0 },
  { key: 'cost', name: 'Себестоимость', getAmount: (pnl: Pnl) => pnl.costOfGoods },
  { key: 'commission', name: 'Комиссия', getAmount: (pnl: Pnl) => pnl.commission },
  { key: 'logistics', name: 'Логистика', getAmount: (pnl: Pnl) => pnl.logistics },
  { key: 'advertising', name: 'Реклама', getAmount: (pnl: Pnl) => pnl.advertising },
  { key: 'storage', name: 'Хранение', getAmount: (pnl: Pnl) => pnl.storage },
  { key: 'otherFees', name: 'Прочие удержания', getAmount: (pnl: Pnl) => pnl.otherFees },
] as const

export type RevenuePartKey = (typeof REVENUE_PARTS)[number]['key']
