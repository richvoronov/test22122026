import {
  explainSignal,
  getPerUnit,
  MARKETPLACE_NAME,
  type AnalyticsReport,
  type Pnl,
  type Product,
} from '#entities/analytics/index.ts'
import { CostForm } from '#features/setCost/index.ts'
import { formatRubles, formatShare } from '#shared/lib/format.ts'
import { Dialog } from '#shared/ui/Dialog.tsx'

import styles from './ProductDetails.module.css'
import { SignalBadge } from './SignalBadge.tsx'

const ROWS: { name: string; getAmount: (pnl: Pnl) => number | null }[] = [
  { name: 'Выручка', getAmount: (pnl) => pnl.revenue },
  {
    name: 'Себестоимость',
    getAmount: (pnl) => (pnl.isCostKnown ? -pnl.costOfGoods : null),
  },
  { name: 'Комиссия', getAmount: (pnl) => -pnl.commission },
  { name: 'Логистика', getAmount: (pnl) => -pnl.logistics },
  { name: 'Реклама', getAmount: (pnl) => -pnl.advertising },
  { name: 'Хранение', getAmount: (pnl) => -pnl.storage },
]

type ProductDetailsProps = {
  product: Product
  report: AnalyticsReport
  onClose: () => void
}

export const ProductDetails = ({ product, report, onClose }: ProductDetailsProps) => (
  <Dialog title={product.name} subtitle={`${product.sku} · ${product.category}`} onClose={onClose}>
    {product.signals.length > 0 && (
      <ul className={styles.signals}>
        {product.signals.map((signal) => (
          <li key={signal}>
            <SignalBadge signal={signal} />
            <p>{explainSignal(signal, product)}</p>
          </li>
        ))}
      </ul>
    )}

    <section>
      <h3>На одну проданную штуку</h3>
      <p className={styles.hint}>Возвращённые штуки не считаются проданными.</p>
      <table className={styles.table}>
        <thead>
          <tr>
            <td />
            {product.marketplaces.map(({ marketplace }) => (
              <th key={marketplace} scope="col">
                {MARKETPLACE_NAME[marketplace]}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {ROWS.map(({ name, getAmount }) => (
            <tr key={name}>
              <th scope="row">{name}</th>
              {product.marketplaces.map(({ marketplace, pnl }) => (
                <td key={marketplace}>{formatRubles(getPerUnit(getAmount(pnl), pnl))}</td>
              ))}
            </tr>
          ))}
          <tr className={styles.profit}>
            <th scope="row">Прибыль</th>
            {product.marketplaces.map(({ marketplace, pnl }) => (
              <td key={marketplace} className={(pnl.profit ?? 0) < 0 ? styles.negative : undefined}>
                {formatRubles(getPerUnit(pnl.profit, pnl))}
              </td>
            ))}
          </tr>
          <tr>
            <th scope="row">Маржа</th>
            {product.marketplaces.map(({ marketplace, pnl }) => (
              <td key={marketplace}>{formatShare(pnl.margin)}</td>
            ))}
          </tr>
          <tr>
            <th scope="row">Продано, шт.</th>
            {product.marketplaces.map(({ marketplace, pnl }) => (
              <td key={marketplace}>{pnl.soldUnits}</td>
            ))}
          </tr>
          <tr>
            <th scope="row">Возвращено, шт.</th>
            {product.marketplaces.map(({ marketplace, pnl }) => (
              <td key={marketplace}>{pnl.returnedUnits}</td>
            ))}
          </tr>
        </tbody>
      </table>
    </section>

    <CostForm
      productId={product.id}
      unitCost={product.unitCost}
      defaultDate={product.pnl.isCostKnown ? report.to : report.dataFrom}
    />
  </Dialog>
)
