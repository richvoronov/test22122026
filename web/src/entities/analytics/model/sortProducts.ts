import type { Product } from './types.ts'

export type SortKey = 'revenue' | 'profit' | 'margin' | 'returnRate' | 'advertisingShare'
export type Sorting = { key: SortKey; isDescending: boolean }

export const sortProducts = (products: Product[], { key, isDescending }: Sorting): Product[] =>
  products.toSorted((left, right) => {
    const [leftValue, rightValue] = [left.pnl[key], right.pnl[key]]
    if (leftValue === null || rightValue === null)
      return Number(leftValue === null) - Number(rightValue === null)
    return isDescending ? rightValue - leftValue : leftValue - rightValue
  })
