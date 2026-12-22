import type { Product } from './types.ts'

export const filterProducts = (
  products: Product[],
  { query, isOnlyWithSignals }: { query: string; isOnlyWithSignals: boolean },
): Product[] => {
  const text = query.trim().toLocaleLowerCase('ru')
  return products.filter(
    ({ name, sku, signals }) =>
      (!isOnlyWithSignals || signals.length > 0) &&
      `${name} ${sku}`.toLocaleLowerCase('ru').includes(text),
  )
}
