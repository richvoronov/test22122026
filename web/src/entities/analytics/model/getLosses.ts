import type { Product } from './types.ts'

export const getLosses = (products: Product[]): number =>
  products
    .flatMap(({ marketplaces }) => marketplaces)
    .reduce((sum, { pnl }) => sum + Math.max(0, -(pnl.profit ?? 0)), 0)
