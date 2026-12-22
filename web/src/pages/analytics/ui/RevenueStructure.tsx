import { MARKETPLACE_NAME, type MarketplacePnl, type Pnl } from '#entities/analytics/index.ts'
import { formatRubles, formatShare } from '#shared/lib/format.ts'

import styles from './RevenueStructure.module.css'

type Row = { name: string; getAmount: (pnl: Pnl) => number }

const EXPENSES: Row[] = [
  { name: 'Себестоимость', getAmount: (pnl) => pnl.costOfGoods },
  { name: 'Комиссия', getAmount: (pnl) => pnl.commission },
  { name: 'Логистика', getAmount: (pnl) => pnl.logistics },
  { name: 'Реклама', getAmount: (pnl) => pnl.advertising },
  { name: 'Хранение', getAmount: (pnl) => pnl.storage },
]
const UNCOSTED: Row = {
  name: 'Не учтено: нет себестоимости',
  getAmount: (pnl) => pnl.uncostedContribution,
}
const PROFIT: Row = { name: 'Прибыль', getAmount: (pnl) => pnl.profit ?? 0 }

export const RevenueStructure = ({ marketplaces }: { marketplaces: MarketplacePnl[] }) => {
  const hasUncosted = marketplaces.some(({ pnl }) => !pnl.isCostKnown)
  const rows = [...EXPENSES, ...(hasUncosted ? [UNCOSTED] : []), PROFIT]

  return (
    <section className={styles.root} aria-label="Куда уходит выручка">
      <h2>Куда уходит выручка</h2>
      <table className={styles.table}>
        <thead>
          <tr>
            <th scope="col">Доля выручки</th>
            {marketplaces.map(({ marketplace, pnl }) => (
              <th key={marketplace} scope="col">
                {MARKETPLACE_NAME[marketplace]}
                <span className={styles.amount}>{formatRubles(pnl.revenue)}</span>
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map((row) => (
            <tr key={row.name} className={row === PROFIT ? styles.profit : undefined}>
              <th scope="row">{row.name}</th>
              {marketplaces.map(({ marketplace, pnl }) => {
                const amount = row.getAmount(pnl)
                return (
                  <td key={marketplace}>
                    {formatShare(pnl.revenue > 0 ? amount / pnl.revenue : null)}
                    <span className={styles.amount}>{formatRubles(amount)}</span>
                  </td>
                )
              })}
            </tr>
          ))}
        </tbody>
      </table>
    </section>
  )
}
