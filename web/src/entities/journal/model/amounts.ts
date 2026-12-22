import type { Operation } from './types.ts'

const movesGoods = ({ kind }: Operation): boolean => kind === 'sale' || kind === 'return'

export const getRevenue = (operation: Operation): number => {
  if (!movesGoods(operation)) return 0
  return operation.kind === 'sale' ? operation.amount : -operation.amount
}

export const getExpenses = (operation: Operation): number => {
  if (!movesGoods(operation)) return operation.amount
  const commission = operation.kind === 'sale' ? operation.commission : -operation.commission
  return commission + operation.logistics
}

export const getProfit = (operation: Operation): number | null =>
  operation.cost === null ? null : getRevenue(operation) - getExpenses(operation) - operation.cost
