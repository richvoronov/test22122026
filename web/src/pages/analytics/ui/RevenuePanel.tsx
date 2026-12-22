import { Group } from '@visx/group'
import { Arc } from '@visx/shape'

import {
  MARKETPLACE_NAME,
  REVENUE_PARTS,
  type MarketplacePnl,
  type Pnl,
} from '#entities/analytics/index.ts'
import { formatRubles, formatShare } from '#shared/lib/format.ts'
import { Panel } from '#shared/ui/index.ts'
import { token } from '#styled-system/tokens'

import { styles } from './RevenuePanel.styles.ts'

const RADIUS = 118
const THICKNESS = 14
const GAP = 0.03

const UNCOSTED = {
  key: 'uncosted',
  name: 'Без поступления',
  getAmount: (pnl: Pnl) => pnl.uncostedContribution,
} as const

const getPartTitle = (name: string, amount: number, revenue: number) =>
  `${name}: ${formatRubles(amount)}${revenue > 0 ? `, ${formatShare(amount / revenue)} выручки` : ''}`

const getCaption = ({ profit, isCostKnown }: Pnl) => {
  if ((profit ?? 0) < 0) return 'расходы больше выручки'
  return isCostKnown ? 'маржа' : 'маржа без товаров, где\u00a0не хватает поступлений'
}

const SUMMARY = [
  { name: 'Выручка', getAmount: (pnl: Pnl) => pnl.revenue },
  { name: 'К выплате', getAmount: (pnl: Pnl) => pnl.payout },
  { name: 'Прибыль', getAmount: (pnl: Pnl) => pnl.profit },
]

const Gauge = ({ totals }: { totals: Pnl }) => {
  const parts = [...REVENUE_PARTS, UNCOSTED]
    .map(({ key, name, getAmount }) => ({ key, name, amount: Math.max(0, getAmount(totals)) }))
    .filter(({ amount }) => amount > 0)
  const total = parts.reduce((sum, { amount }) => sum + amount, 0)
  const available = Math.PI - GAP * Math.max(0, parts.length - 1)

  let start = -Math.PI / 2
  const arcs = parts.map(({ key, name, amount }) => {
    const [startAngle, endAngle] = [start, start + (amount / total) * available]
    start = endAngle + GAP
    return { key, name, amount, startAngle, endAngle }
  })

  return (
    <div className={styles.gauge}>
      <svg width={RADIUS * 2} height={RADIUS + 4} aria-hidden="true">
        <Group top={RADIUS} left={RADIUS}>
          {arcs.map(({ key, name, amount, startAngle, endAngle }) => (
            <Arc
              key={key}
              startAngle={startAngle}
              endAngle={endAngle}
              innerRadius={RADIUS - THICKNESS}
              outerRadius={RADIUS}
              cornerRadius={4}
              fill={token.var(`colors.chart.${key}`)}
            >
              {({ path }) => (
                <path
                  d={
                    path({
                      startAngle,
                      endAngle,
                      innerRadius: RADIUS - THICKNESS,
                      outerRadius: RADIUS,
                      padAngle: 0,
                    }) ?? ''
                  }
                  fill={token.var(`colors.chart.${key}`)}
                >
                  <title>{getPartTitle(name, amount, totals.revenue)}</title>
                </path>
              )}
            </Arc>
          ))}
        </Group>
      </svg>
      <div className={styles.center}>
        <p className={styles.margin}>{formatShare(totals.margin)}</p>
        <p className={styles.caption}>{getCaption(totals)}</p>
      </div>
    </div>
  )
}

type RevenuePanelProps = { totals: Pnl; marketplaces: MarketplacePnl[] }

export const RevenuePanel = ({ totals, marketplaces }: RevenuePanelProps) => {
  const parts = [...REVENUE_PARTS, UNCOSTED].filter(
    ({ key, getAmount }) => key === 'profit' || getAmount(totals) !== 0,
  )
  return (
    <Panel title="Площадки: куда уходит выручка">
      <Gauge totals={totals} />
      <div className={styles.card}>
        <table className={styles.table}>
          <thead>
            <tr>
              <th scope="col">Доля выручки</th>
              {marketplaces.map(({ marketplace }) => (
                <th key={marketplace} scope="col">
                  {MARKETPLACE_NAME[marketplace]}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {parts.map(({ key, name, getAmount }) => (
              <tr key={key}>
                <th scope="row">
                  <span className={styles.part}>
                    <span
                      className={styles.dot}
                      style={{ background: token.var(`colors.chart.${key}`) }}
                    />
                    {name}
                  </span>
                </th>
                {marketplaces.map(({ marketplace, pnl }) => (
                  <td key={marketplace} title={formatRubles(getAmount(pnl))}>
                    {formatShare(pnl.revenue > 0 ? getAmount(pnl) / pnl.revenue : null)}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
          <tfoot>
            {SUMMARY.map(({ name, getAmount }) => (
              <tr key={name}>
                <th scope="row">{name}</th>
                {marketplaces.map(({ marketplace, pnl }) => (
                  <td key={marketplace}>{formatRubles(getAmount(pnl))}</td>
                ))}
              </tr>
            ))}
          </tfoot>
        </table>
      </div>
      <p className={styles.note}>
        К выплате — выручка минус всё, что удержала площадка, до закупки. Сверьте с суммой к оплате
        в личном кабинете за те же дни: если расходится, загружено не всё или рекламу оплачивали
        отдельно.
      </p>
    </Panel>
  )
}
