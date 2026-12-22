import {
  getPointsChange,
  getRelativeChange,
  type AnalyticsReport,
  type Change,
} from '#entities/analytics/index.ts'
import { formatRubles, formatShare } from '#shared/lib/format.ts'

import styles from './Totals.module.css'

const ARROW: Record<Change['direction'], string> = { up: '↑', down: '↓', same: '' }
const DIRECTION_NAME: Record<Change['direction'], string> = {
  up: 'выросло на',
  down: 'снизилось на',
  same: '',
}

type TotalProps = {
  label: string
  value: string
  change: Change | null
  isGrowthGood?: boolean
  note?: string
}

const Total = ({ label, value, change, isGrowthGood = true, note }: TotalProps) => {
  const isGood = change?.direction === (isGrowthGood ? 'up' : 'down')
  return (
    <div className={styles.total}>
      <dt>{label}</dt>
      <dd>
        <span className={styles.value}>{value}</span>
        {change?.direction === 'same' && <span className={styles.note}>без изменений</span>}
        {change && change.direction !== 'same' && (
          <span className={isGood ? styles.better : styles.worse}>
            <span aria-hidden="true">{ARROW[change.direction]} </span>
            <span className={styles.hidden}>{DIRECTION_NAME[change.direction]} </span>
            {change.text}
          </span>
        )}
        {note && <span className={styles.note}>{note}</span>}
      </dd>
    </div>
  )
}

export const Totals = ({ report: { totals, previousTotals } }: { report: AnalyticsReport }) => (
  <section aria-label="Итоги периода" className={styles.root}>
    <dl className={styles.totals}>
      <Total
        label="Прибыль"
        value={formatRubles(totals.profit)}
        change={getRelativeChange(totals.profit, previousTotals?.profit ?? null)}
        note={
          totals.isCostKnown
            ? undefined
            : `не учтено ${formatRubles(totals.uncostedRevenue)} выручки: нет себестоимости`
        }
      />
      <Total
        label="Маржа"
        value={formatShare(totals.margin)}
        change={getPointsChange(totals.margin, previousTotals?.margin ?? null)}
      />
      <Total
        label="Выручка"
        value={formatRubles(totals.revenue)}
        change={getRelativeChange(totals.revenue, previousTotals?.revenue ?? null)}
      />
      <Total
        label="Возвраты"
        value={formatShare(totals.returnRate)}
        change={getPointsChange(totals.returnRate, previousTotals?.returnRate ?? null)}
        isGrowthGood={false}
      />
    </dl>
    <p className={styles.footnote}>
      {previousTotals
        ? 'Изменения — к такому же периоду прямо перед этим. '
        : 'Сравнения нет: предыдущий период не покрыт данными целиком. '}
      Прибыль — до налогов и общих расходов компании.
    </p>
  </section>
)
