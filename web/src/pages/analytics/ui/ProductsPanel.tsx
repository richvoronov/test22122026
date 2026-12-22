import { useState } from 'react'

import { reatomComponent } from '@reatom/react'
import { ArrowDownIcon, ArrowUpIcon, SearchIcon } from 'lucide-react'

import {
  reportResource,
  SignalBadge,
  type Product,
  type SortKey,
} from '#entities/analytics/index.ts'
import { formatRubles, formatShare, formatUnits } from '#shared/lib/format.ts'
import { PAGE_SECTION } from '#shared/model/pageSection.ts'
import { Input, Panel, SegmentGroup, Table } from '#shared/ui/index.ts'
import { cx } from '#styled-system/css'

import {
  changeSortingAction,
  isOnlyWithSignalsAtom,
  openProductIdAtom,
  queryAtom,
  sortingAtom,
  visibleProductsComputed,
} from '../model/products.ts'
import { styles } from './ProductsPanel.styles.ts'

const COLUMNS: { key: SortKey; name: string; format: (product: Product) => string }[] = [
  { key: 'revenue', name: 'Выручка', format: ({ pnl }) => formatRubles(pnl.revenue) },
  { key: 'expenses', name: 'Расходы', format: ({ pnl }) => formatRubles(pnl.revenue - pnl.payout) },
  { key: 'profit', name: 'Прибыль', format: ({ pnl }) => formatRubles(pnl.profit) },
  { key: 'margin', name: 'Маржа', format: ({ pnl }) => formatShare(pnl.margin) },
  { key: 'stock', name: 'Остаток', format: ({ stock }) => formatRubles(stock.value) },
]

const isNegative = (key: SortKey, { pnl }: Product) =>
  (key === 'profit' || key === 'margin') && (pnl[key] ?? 0) < 0

const VIEWS = [
  { value: 'all' as const, label: 'Все' },
  { value: 'signals' as const, label: 'Требуют внимания' },
]

const getAriaSort = (isActive: boolean, isDescending: boolean) => {
  if (!isActive) return 'none'
  return isDescending ? 'descending' : 'ascending'
}

export const ProductsPanel = reatomComponent(() => {
  const [query, setQuery] = useState(() => queryAtom())
  const products = visibleProductsComputed()
  const sorting = sortingAtom()

  const handleQueryChange = (text: string) => {
    setQuery(text)
    queryAtom.set(text)
  }

  return (
    <Panel
      id={PAGE_SECTION.Products}
      title="Товары"
      count={reportResource.data()?.products.length ?? 0}
      actions={
        <>
          <SegmentGroup
            aria-label="Какие товары показать"
            className={styles.segments}
            items={VIEWS}
            value={isOnlyWithSignalsAtom() ? 'signals' : 'all'}
            onValueChange={({ value }) => isOnlyWithSignalsAtom.set(value === 'signals')}
          />
          <Input
            type="search"
            className={styles.search}
            startContent={<SearchIcon size="1rem" />}
            placeholder="Название или артикул"
            aria-label="Найти товар"
            value={query}
            onChange={(event) => handleQueryChange(event.target.value)}
          />
        </>
      }
    >
      <div className={styles.scroll}>
        <Table.Root className={styles.table}>
          <Table.Head>
            <Table.Row>
              <Table.ColumnHeader>Товар</Table.ColumnHeader>
              {COLUMNS.map(({ key, name }) => {
                const isActive = sorting.key === key
                return (
                  <Table.ColumnHeader
                    key={key}
                    className={styles.headerNumber}
                    aria-sort={getAriaSort(isActive, sorting.isDescending)}
                  >
                    <button
                      type="button"
                      className={styles.sort}
                      onClick={() => changeSortingAction(key)}
                    >
                      {name}
                      {isActive &&
                        (sorting.isDescending ? (
                          <ArrowDownIcon size="0.875rem" />
                        ) : (
                          <ArrowUpIcon size="0.875rem" />
                        ))}
                    </button>
                  </Table.ColumnHeader>
                )
              })}
            </Table.Row>
          </Table.Head>
          <Table.Body>
            {products.map((product) => {
              const { id, name, sku, signals, stock } = product
              return (
                <Table.Row
                  key={id}
                  className={styles.row}
                  onClick={() => openProductIdAtom.set(id)}
                >
                  <Table.Cell className={styles.product}>
                    <button type="button" className={styles.name}>
                      {name}
                    </button>
                    <span className={styles.meta}>
                      {sku} · в остатке {formatUnits(stock.units)}
                      {signals.map((signal) => (
                        <SignalBadge key={signal} signal={signal} />
                      ))}
                    </span>
                  </Table.Cell>
                  {COLUMNS.map(({ key, format }) => (
                    <Table.Cell
                      key={key}
                      className={cx(styles.number, isNegative(key, product) && styles.negative)}
                    >
                      {format(product)}
                    </Table.Cell>
                  ))}
                </Table.Row>
              )
            })}
          </Table.Body>
        </Table.Root>
        {products.length === 0 && <p className={styles.empty}>Таких товаров нет.</p>}
      </div>
    </Panel>
  )
}, 'ProductsPanel')
