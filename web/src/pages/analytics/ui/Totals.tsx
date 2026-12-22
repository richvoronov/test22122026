import type { ReactNode } from 'react'

import { PercentIcon, ShoppingBagIcon, Undo2Icon, WalletIcon } from 'lucide-react'

import {
  getPointsChange,
  getRelativeChange,
  type AnalyticsReport,
  type Change,
} from '#entities/analytics/index.ts'
import { formatRubles, formatShare } from '#shared/lib/format.ts'
import { PAGE_SECTION } from '#shared/model/pageSection.ts'
import { Panel } from '#shared/ui/index.ts'

import { change as changeStyle, icon as iconStyle, styles } from './Totals.styles.ts'

type TotalProps = {
  label: string
  value: string
  icon: ReactNode
  iconTone: 'accent' | 'positive' | 'neutral' | 'warning'
  change: Change | null
  isGrowthGood?: boolean
}

const getChangeText = ({ text, direction }: Change): string => {
  if (direction === 'same') return 'без изменений'
  return direction === 'up' ? `больше на ${text}` : `меньше на ${text}`
}

const Total = ({ label, value, icon, iconTone, change, isGrowthGood = true }: TotalProps) => {
  const isBetter = change?.direction === (isGrowthGood ? 'up' : 'down')
  const tone = isBetter ? 'better' : 'worse'
  return (
    <div className={styles.total}>
      <span className={iconStyle({ tone: iconTone })} aria-hidden="true">
        {icon}
      </span>
      <div>
        <dt className={styles.label}>{label}</dt>
        <dd>
          <span className={styles.value}>{value}</span>
          {change && (
            <span className={changeStyle({ tone: change.direction === 'same' ? 'same' : tone })}>
              {getChangeText(change)}
            </span>
          )}
        </dd>
      </div>
    </div>
  )
}

export const Totals = ({ report: { totals, previousTotals } }: { report: AnalyticsReport }) => (
  <Panel id={PAGE_SECTION.Totals} title="Итоги периода">
    <dl className={styles.totals}>
      <Total
        label="Прибыль до налогов"
        value={formatRubles(totals.profit)}
        icon={<WalletIcon size="1.25rem" />}
        iconTone="accent"
        change={getRelativeChange(totals.profit, previousTotals?.profit ?? null)}
      />
      <Total
        label="Маржа"
        value={formatShare(totals.margin)}
        icon={<PercentIcon size="1.25rem" />}
        iconTone="positive"
        change={getPointsChange(totals.margin, previousTotals?.margin ?? null)}
      />
      <Total
        label="Выручка"
        value={formatRubles(totals.revenue)}
        icon={<ShoppingBagIcon size="1.25rem" />}
        iconTone="neutral"
        change={getRelativeChange(totals.revenue, previousTotals?.revenue ?? null)}
      />
      <Total
        label="Возвраты"
        value={formatShare(totals.returnRate)}
        icon={<Undo2Icon size="1.25rem" />}
        iconTone="warning"
        change={getPointsChange(totals.returnRate, previousTotals?.returnRate ?? null)}
        isGrowthGood={false}
      />
    </dl>
    <p className={styles.note}>
      Общие расходы компании — зарплаты, аренда, упаковка — в прибыль тоже не входят.{' '}
      {previousTotals
        ? 'Сравнение — с таким же периодом прямо перед этим.'
        : 'Сравнения нет: данные есть не за все дни этого и прошлого периода.'}
      {!totals.isCostKnown &&
        ` В прибыль не вошли товары без себестоимости: их выручка — ${formatRubles(totals.uncostedRevenue)}, расходы площадок — ${formatRubles(totals.uncostedRevenue - totals.uncostedContribution)}.`}
    </p>
  </Panel>
)
