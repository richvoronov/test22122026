import { useState } from 'react'

import {
  filterProducts,
  sortProducts,
  type Pnl,
  type Product,
  type Sorting,
  type SortKey,
} from '#entities/analytics/index.ts'
import { formatRubles, formatShare } from '#shared/lib/format.ts'
import inputStyles from '#shared/ui/Input.module.css'
import { SegmentedControl } from '#shared/ui/SegmentedControl.tsx'

import styles from './ProductsTable.module.css'
import { SignalBadge } from './SignalBadge.tsx'

const COLUMNS: { key: SortKey; name: string; format: (pnl: Pnl) => string }[] = [
  { key: 'revenue', name: 'Выручка', format: (pnl) => formatRubles(pnl.revenue) },
  { key: 'profit', name: 'Прибыль', format: (pnl) => formatRubles(pnl.profit) },
  { key: 'margin', name: 'Маржа', format: (pnl) => formatShare(pnl.margin) },
  { key: 'returnRate', name: 'Возвраты', format: (pnl) => formatShare(pnl.returnRate) },
  { key: 'advertisingShare', name: 'Реклама', format: (pnl) => formatShare(pnl.advertisingShare) },
]

type ProductsTableProps = {
  products: Product[]
  onProductOpen: (id: number) => void
}

export const ProductsTable = ({ products, onProductOpen }: ProductsTableProps) => {
  const [query, setQuery] = useState('')
  const [isOnlyWithSignals, setIsOnlyWithSignals] = useState(false)
  const [sorting, setSorting] = useState<Sorting>({ key: 'profit', isDescending: false })

  const signalCount = products.filter(({ signals }) => signals.length > 0).length
  const visibleProducts = sortProducts(
    filterProducts(products, { query, isOnlyWithSignals }),
    sorting,
  )

  const handleSortingChange = (key: SortKey) =>
    setSorting((current) => ({
      key,
      isDescending: current.key === key ? !current.isDescending : true,
    }))

  return (
    <section className={styles.root} aria-label="Товары">
      <header className={styles.header}>
        <h2>Товары</h2>
        <SegmentedControl
          label="Какие товары показать"
          options={[
            { value: 'all', label: `Все ${products.length}` },
            { value: 'signals', label: `Требуют внимания ${signalCount}` },
          ]}
          value={isOnlyWithSignals ? 'signals' : 'all'}
          onChange={(value) => setIsOnlyWithSignals(value === 'signals')}
        />
        <input
          type="search"
          className={`${inputStyles.input} ${styles.search}`}
          placeholder="Название или артикул"
          aria-label="Найти товар"
          value={query}
          onChange={(event) => setQuery(event.target.value)}
        />
      </header>

      <div className={styles.scroll}>
        <table className={styles.table}>
          <thead>
            <tr>
              <th scope="col">Товар</th>
              {COLUMNS.map(({ key, name }) => {
                const isActive = sorting.key === key
                const direction = sorting.isDescending ? 'descending' : 'ascending'
                return (
                  <th key={key} scope="col" aria-sort={isActive ? direction : 'none'}>
                    <button
                      type="button"
                      className={styles.sort}
                      onClick={() => handleSortingChange(key)}
                    >
                      {name}
                      <span aria-hidden="true">
                        {isActive ? (sorting.isDescending ? ' ↓' : ' ↑') : ''}
                      </span>
                    </button>
                  </th>
                )
              })}
            </tr>
          </thead>
          <tbody>
            {visibleProducts.map(({ id, name, sku, category, signals, pnl }) => (
              <tr key={id} onClick={() => onProductOpen(id)}>
                <th scope="row">
                  <button type="button" className={styles.name}>
                    {name}
                  </button>
                  <span className={styles.meta}>
                    {sku} · {category}
                    {signals.map((signal) => (
                      <SignalBadge key={signal} signal={signal} />
                    ))}
                  </span>
                </th>
                {COLUMNS.map(({ key, format }) => (
                  <td key={key} className={(pnl[key] ?? 0) < 0 ? styles.negative : undefined}>
                    {format(pnl)}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
        {visibleProducts.length === 0 && <p className={styles.empty}>Таких товаров нет.</p>}
      </div>
    </section>
  )
}
