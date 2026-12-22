import { reatomComponent } from '@reatom/react'

import {
  explainSignal,
  getPerUnit,
  MARKETPLACE_NAME,
  SignalBadge,
  type Pnl,
  type Product,
} from '#entities/analytics/index.ts'
import { journalResource, type Receipt } from '#entities/journal/index.ts'
import { formatDay, formatRubles, formatShare } from '#shared/lib/format.ts'
import { SidePanel } from '#shared/ui/index.ts'

import { openProductComputed, openProductIdAtom } from '../model/products.ts'
import { styles } from './ProductDetails.styles.ts'

type Row = { name: string; format: (pnl: Pnl) => string; isProfit?: boolean }

const formatPerUnit = (amount: number | null, pnl: Pnl) => formatRubles(getPerUnit(amount, pnl))

const ROWS: Row[] = [
  { name: 'Выручка', format: (pnl) => formatPerUnit(pnl.revenue, pnl) },
  {
    name: 'Себестоимость',
    format: (pnl) => formatPerUnit(pnl.isCostKnown ? -pnl.costOfGoods : null, pnl),
  },
  { name: 'Комиссия', format: (pnl) => formatPerUnit(-pnl.commission, pnl) },
  { name: 'Логистика', format: (pnl) => formatPerUnit(-pnl.logistics, pnl) },
  { name: 'Реклама', format: (pnl) => formatPerUnit(-pnl.advertising, pnl) },
  { name: 'Хранение', format: (pnl) => formatPerUnit(-pnl.storage, pnl) },
  { name: 'Прочие удержания', format: (pnl) => formatPerUnit(-pnl.otherFees, pnl) },
  { name: 'Прибыль', format: (pnl) => formatPerUnit(pnl.profit, pnl), isProfit: true },
  { name: 'Маржа', format: (pnl) => formatShare(pnl.margin) },
  { name: 'Продано, шт.', format: (pnl) => String(pnl.soldUnits) },
  { name: 'Возвращено, шт.', format: (pnl) => String(pnl.returnedUnits) },
]

const UnitEconomics = ({ marketplaces }: Pick<Product, 'marketplaces'>) => (
  <section>
    <h3 className={styles.title}>На одну проданную штуку</h3>
    <p className={styles.hint}>Возвращённые штуки не считаются проданными.</p>
    <table className={styles.table}>
      <thead>
        <tr>
          <td />
          {marketplaces.map(({ marketplace }) => (
            <th key={marketplace} scope="col">
              {MARKETPLACE_NAME[marketplace]}
            </th>
          ))}
        </tr>
      </thead>
      <tbody>
        {ROWS.map(({ name, format, isProfit }) => (
          <tr key={name} className={isProfit ? styles.profit : undefined}>
            <th scope="row">{name}</th>
            {marketplaces.map(({ marketplace, pnl }) => (
              <td
                key={marketplace}
                className={isProfit && (pnl.profit ?? 0) < 0 ? styles.negative : undefined}
              >
                {format(pnl)}
              </td>
            ))}
          </tr>
        ))}
      </tbody>
    </table>
  </section>
)

const ProductBatches = ({ receipts }: { receipts: Receipt[] }) => (
  <section>
    <h3 className={styles.title}>Поступления и остаток</h3>
    <p className={styles.hint}>Первыми продаются штуки из самого раннего поступления.</p>
    {receipts.length === 0 && <p>Поступлений нет.</p>}
    {receipts.length > 0 && (
      <table className={styles.table}>
        <thead>
          <tr>
            <th scope="col">Дата</th>
            <th scope="col">Поступило</th>
            <th scope="col">Цена</th>
            <th scope="col">Осталось</th>
          </tr>
        </thead>
        <tbody>
          {receipts.toReversed().map(({ id, date, quantity, unitCost, remaining }) => (
            <tr key={id}>
              <th scope="row">{formatDay(date)}</th>
              <td>{quantity} шт.</td>
              <td>{formatRubles(unitCost)}</td>
              <td>{remaining} шт.</td>
            </tr>
          ))}
        </tbody>
      </table>
    )}
  </section>
)

export const ProductDetails = reatomComponent(() => {
  const product = openProductComputed()
  const receipts =
    journalResource.data()?.receipts.filter(({ productId }) => productId === product?.id) ?? []

  return (
    <SidePanel
      isOpen={product !== undefined}
      title={product?.name ?? ''}
      subtitle={product && `артикул ${product.sku}`}
      onClose={() => openProductIdAtom.set(null)}
    >
      {product && (
        <>
          {product.signals.length > 0 && (
            <ul className={styles.signals}>
              {product.signals.map((signal) => (
                <li key={signal} className={styles.signal}>
                  <SignalBadge signal={signal} />
                  <p>{explainSignal(signal, product)}</p>
                </li>
              ))}
            </ul>
          )}
          {product.marketplaces.length > 0 && <UnitEconomics marketplaces={product.marketplaces} />}
          <ProductBatches receipts={receipts} />
        </>
      )}
    </SidePanel>
  )
}, 'ProductDetails')
