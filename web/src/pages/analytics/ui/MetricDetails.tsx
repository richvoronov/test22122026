import { reatomComponent } from '@reatom/react'

import { MARKETPLACE_NAME, reportResource } from '#entities/analytics/index.ts'
import {
  BatchList,
  getExpenses,
  getMetricLines,
  getRevenue,
  journalResource,
  OPERATION_NAME,
  type Metric,
  type MetricLine,
  type Operation,
} from '#entities/journal/index.ts'
import { formatExactRubles, formatFullDay, formatUnits } from '#shared/lib/format.ts'
import { useVisibleCount } from '#shared/lib/useVisibleCount.ts'
import { Button, SidePanel } from '#shared/ui/index.ts'

import { openMetricAtom } from '../model/metric.ts'
import { styles } from './MetricDetails.styles.ts'

const METRICS: Record<Metric, { name: string; formula: string }> = {
  profit: { name: 'Прибыль', formula: 'Выручка минус расходы и себестоимость каждой операции' },
  revenue: { name: 'Выручка', formula: 'Продажи минус возвраты' },
  expenses: { name: 'Расходы', formula: 'Комиссия, логистика, реклама и другие удержания' },
  cost: {
    name: 'Себестоимость',
    formula: 'Цена закупки проданных штук. Первыми списываются самые ранние поступления (FIFO)',
  },
  stock: { name: 'В остатках', formula: 'Непроданные штуки по цене своего поступления' },
}

const OperationMeta = ({ metric, operation }: { metric: Metric; operation: Operation }) => {
  if (metric === 'cost') return <BatchList batches={operation.batches} />
  const movesGoods = operation.kind === 'sale' || operation.kind === 'return'
  if (metric === 'expenses' && movesGoods)
    return (
      <>
        комиссия{' '}
        {formatExactRubles(
          operation.kind === 'sale' ? operation.commission : -operation.commission,
        )}
        , логистика {formatExactRubles(operation.logistics)}
      </>
    )
  if (metric === 'profit' && movesGoods)
    return (
      <>
        выручка {formatExactRubles(getRevenue(operation))}, расходы{' '}
        {formatExactRubles(getExpenses(operation))}, себестоимость{' '}
        {formatExactRubles(operation.cost ?? 0)}
      </>
    )
  return <>№ {operation.number}</>
}

const Line = ({ metric, line }: { metric: Metric; line: MetricLine }) => {
  if (line.type === 'receipt') {
    const { productName, date, remaining, quantity, unitCost } = line.receipt
    return (
      <li className={styles.line}>
        <span>{productName}</span>
        <span className={styles.amount}>{formatExactRubles(line.amount)}</span>
        <span className={styles.meta}>
          Поступление {formatFullDay(date)}: осталось {remaining} из {formatUnits(quantity)} по{' '}
          {formatExactRubles(unitCost)}
        </span>
      </li>
    )
  }

  const { operation } = line
  return (
    <li className={styles.line}>
      <span>
        {OPERATION_NAME[operation.kind]}: {operation.productName}
        {operation.quantity > 0 && `, ${formatUnits(operation.quantity)}`}
      </span>
      <span className={styles.amount}>{formatExactRubles(line.amount)}</span>
      <span className={styles.meta}>
        {formatFullDay(operation.date)}, {MARKETPLACE_NAME[operation.marketplace]} ·{' '}
        <OperationMeta metric={metric} operation={operation} />
      </span>
    </li>
  )
}

const getExcludedNames = (metric: Metric, operations: Operation[]): string[] =>
  metric === 'profit' || metric === 'cost'
    ? [
        ...new Set(
          operations.filter(({ isCounted }) => !isCounted).map(({ productName }) => productName),
        ),
      ]
    : []

type MetricLinesProps = { metric: Metric; lines: MetricLine[]; excludedNames: string[] }

const MetricLines = ({ metric, lines, excludedNames }: MetricLinesProps) => {
  const [visibleCount, showMore] = useVisibleCount()
  const total = lines.reduce((sum, { amount }) => sum + amount, 0)
  return (
    <>
      <div>
        <p className={styles.total}>{formatExactRubles(total)}</p>
        <p className={styles.formula}>{METRICS[metric].formula}</p>
        {excludedNames.length > 0 && (
          <p className={styles.excluded}>
            Не вошли: {excludedNames.join(', ')}. Себестоимость этих товаров неизвестна.
          </p>
        )}
      </div>
      <ul className={styles.list}>
        {lines.slice(0, visibleCount).map((line) => (
          <Line
            key={line.type === 'receipt' ? line.receipt.id : line.operation.id}
            metric={metric}
            line={line}
          />
        ))}
      </ul>
      {lines.length > visibleCount && (
        <Button variant="outline" onClick={showMore}>
          Показать ещё, осталось {lines.length - visibleCount}
        </Button>
      )}
    </>
  )
}

export const MetricDetails = reatomComponent(() => {
  const metric = openMetricAtom()
  const journal = journalResource.data()
  const report = reportResource.data()

  return (
    <SidePanel
      isOpen={metric !== null}
      title={metric ? METRICS[metric].name : ''}
      subtitle={
        report && metric
          ? metric === 'stock'
            ? `на ${formatFullDay(report.to)}`
            : `${formatFullDay(report.from)} – ${formatFullDay(report.to)}`
          : undefined
      }
      onClose={() => openMetricAtom.set(null)}
    >
      {metric && journal && (
        <MetricLines
          key={metric}
          metric={metric}
          lines={getMetricLines(metric, journal)}
          excludedNames={getExcludedNames(metric, journal.operations)}
        />
      )}
      {metric && !journal && <p className={styles.formula}>Загружаем операции…</p>}
    </SidePanel>
  )
}, 'MetricDetails')
