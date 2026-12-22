import { getExpenses, getProfit, getRevenue } from './amounts.ts'
import type { Journal, Operation, Receipt } from './types.ts'

export type Metric = 'profit' | 'revenue' | 'expenses' | 'cost' | 'stock'

export type MetricLine =
  | { type: 'operation'; amount: number; operation: Operation }
  | { type: 'receipt'; amount: number; receipt: Receipt }

const getOperationAmount = (metric: Exclude<Metric, 'stock'>, operation: Operation): number => {
  switch (metric) {
    case 'revenue':
      return getRevenue(operation)
    case 'expenses':
      return getExpenses(operation)
    case 'cost':
      return operation.isCounted ? (operation.cost ?? 0) : 0
    case 'profit':
      return operation.isCounted ? (getProfit(operation) ?? 0) : 0
  }
}

export const getMetricLines = (
  metric: Metric,
  { operations, receipts }: Pick<Journal, 'operations' | 'receipts'>,
): MetricLine[] =>
  metric === 'stock'
    ? receipts
        .filter(({ remaining }) => remaining > 0)
        .map((receipt) => ({
          type: 'receipt',
          amount: receipt.remaining * receipt.unitCost,
          receipt,
        }))
    : operations
        .map((operation) => ({
          type: 'operation' as const,
          amount: getOperationAmount(metric, operation),
          operation,
        }))
        .filter(({ amount }) => amount !== 0)
