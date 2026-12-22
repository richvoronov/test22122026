import type { ReactNode } from 'react'

import { BoxesIcon, ReceiptIcon, ShoppingBagIcon, TagIcon, WalletIcon } from 'lucide-react'

import {
  getRelativeChange,
  type AnalyticsReport,
  type Change,
  type Pnl,
} from '#entities/analytics/index.ts'
import type { Metric } from '#entities/journal/index.ts'
import { formatRubles, formatShare, formatUnits } from '#shared/lib/format.ts'
import { PAGE_SECTION } from '#shared/model/pageSection.ts'
import { Panel } from '#shared/ui/index.ts'

import { openMetricAtom } from '../model/metric.ts'
import { change as changeStyle, icon as iconStyle, styles } from './Totals.styles.ts'

type TotalProps = {
  metric: Metric
  label: string
  value: string
  detail: string
  icon: ReactNode
  iconTone: 'accent' | 'positive' | 'neutral' | 'warning'
  change?: Change | null
  isGrowthGood?: boolean
}

const getChangeText = ({ text, direction }: Change): string => {
  if (direction === 'same') return 'без изменений'
  return direction === 'up' ? `больше на ${text}` : `меньше на ${text}`
}

const getChangeTone = ({ direction }: Change, isGrowthGood: boolean) => {
  if (direction === 'same') return 'same'
  return direction === (isGrowthGood ? 'up' : 'down') ? 'better' : 'worse'
}

const Total = ({
  metric,
  label,
  value,
  detail,
  icon,
  iconTone,
  change,
  isGrowthGood = true,
}: TotalProps) => (
  <button
    type="button"
    className={styles.total}
    title="Показать операции"
    onClick={() => openMetricAtom.set(metric)}
  >
    <span className={styles.label}>
      <span className={iconStyle({ tone: iconTone })} aria-hidden="true">
        {icon}
      </span>
      {label}
    </span>
    <span className={styles.value}>{value}</span>
    <span className={styles.detail}>{detail}</span>
    {change && (
      <span className={changeStyle({ tone: getChangeTone(change, isGrowthGood) })}>
        {getChangeText(change)}
      </span>
    )}
  </button>
)

const getExpenses = (pnl: Pnl) => pnl.revenue - pnl.payout
const getShareText = (amount: number, { revenue }: Pnl) =>
  revenue > 0 ? `${formatShare(amount / revenue)} выручки` : 'выручки нет'

export const Totals = ({
  report: { totals, previousTotals: previous, stock },
}: {
  report: AnalyticsReport
}) => (
  <Panel id={PAGE_SECTION.Totals} title="Главное за период">
    <div className={styles.totals}>
      <Total
        metric="profit"
        label="Прибыль"
        value={formatRubles(totals.profit)}
        detail={`маржа ${formatShare(totals.margin)}`}
        icon={<WalletIcon size="1.125rem" />}
        iconTone="accent"
        change={previous && getRelativeChange(totals.profit, previous.profit)}
      />
      <Total
        metric="revenue"
        label="Выручка"
        value={formatRubles(totals.revenue)}
        detail={`продано ${formatUnits(totals.soldUnits)}`}
        icon={<ShoppingBagIcon size="1.125rem" />}
        iconTone="neutral"
        change={previous && getRelativeChange(totals.revenue, previous.revenue)}
      />
      <Total
        metric="expenses"
        label="Расходы"
        value={formatRubles(getExpenses(totals))}
        detail={getShareText(getExpenses(totals), totals)}
        icon={<ReceiptIcon size="1.125rem" />}
        iconTone="warning"
        change={previous && getRelativeChange(getExpenses(totals), getExpenses(previous))}
        isGrowthGood={false}
      />
      <Total
        metric="cost"
        label="Себестоимость"
        value={formatRubles(totals.costOfGoods)}
        detail={getShareText(totals.costOfGoods, totals)}
        icon={<TagIcon size="1.125rem" />}
        iconTone="neutral"
      />
      <Total
        metric="stock"
        label="В остатках"
        value={formatRubles(stock.value)}
        detail={`${formatUnits(stock.units)} на складе`}
        icon={<BoxesIcon size="1.125rem" />}
        iconTone="positive"
      />
    </div>
    <p className={styles.formula}>Прибыль = выручка − расходы − себестоимость</p>
    <p className={styles.note}>
      Нажмите на показатель, чтобы увидеть операции.
      {previous && ' Сравнение — с таким же периодом прямо перед этим.'}
      {!totals.isCostKnown &&
        ` В прибыль не вошли товары, где не хватает поступлений или продаж для возврата: их выручка — ${formatRubles(totals.uncostedRevenue)}, расходы — ${formatRubles(totals.uncostedRevenue - totals.uncostedContribution)}.`}
    </p>
  </Panel>
)
