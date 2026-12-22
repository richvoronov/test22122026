import type { Product } from './types.ts'

export type SortKey = 'revenue' | 'expenses' | 'profit' | 'margin' | 'stock'
export type Sorting = { key: SortKey; isDescending: boolean }

const getValue = ({ pnl, stock }: Product, key: SortKey): number | null => {
  if (key === 'stock') return stock.value
  return key === 'expenses' ? pnl.revenue - pnl.payout : pnl[key]
}

export const sortProducts = (products: Product[], { key, isDescending }: Sorting): Product[] =>
  products.toSorted((left, right) => {
    const [leftValue, rightValue] = [getValue(left, key), getValue(right, key)]
    if (leftValue === null || rightValue === null)
      return Number(leftValue === null) - Number(rightValue === null)
    return isDescending ? rightValue - leftValue : leftValue - rightValue
  })
