import {
  explainSignal,
  getLosses,
  SignalBadge,
  sortProducts,
  type Product,
} from '#entities/analytics/index.ts'
import { formatRubles } from '#shared/lib/format.ts'
import { Panel } from '#shared/ui/index.ts'

import { openProductIdAtom } from '../model/products.ts'
import { styles } from './AttentionPanel.styles.ts'

export const AttentionPanel = ({ products }: { products: Product[] }) => {
  const productsWithSignals = sortProducts(
    products.filter(({ signals }) => signals.length > 0),
    { key: 'profit', isDescending: false },
  )

  const losses = getLosses(products)

  return (
    <Panel title="Требуют внимания" count={productsWithSignals.length}>
      {losses > 0 && (
        <p className={styles.losses}>
          Убыточные продажи за период стоили {formatRubles(losses)}: столько потеряли товары на тех
          площадках, где они в минусе.
        </p>
      )}
      {productsWithSignals.length === 0 && (
        <p className={styles.empty}>Все товары прибыльны, поступлений хватает на все продажи.</p>
      )}
      <ul className={styles.list}>
        {productsWithSignals.map((product) => (
          <li key={product.id}>
            <button
              type="button"
              className={styles.card}
              onClick={() => openProductIdAtom.set(product.id)}
            >
              <span className={styles.name}>{product.name}</span>
              <span className={styles.badges}>
                {product.signals.map((signal) => (
                  <SignalBadge key={signal} signal={signal} />
                ))}
              </span>
              <span className={styles.reason}>
                {product.signals[0] && explainSignal(product.signals[0], product)}
              </span>
            </button>
          </li>
        ))}
      </ul>
    </Panel>
  )
}
