import { expect, test } from 'vitest'

import { getMetricLines, type Metric } from '../getMetricLines.ts'
import type { Operation, Receipt } from '../types.ts'

const createOperation = (operation: Partial<Operation>): Operation => ({
  id: 1,
  number: 'OZ-1',
  date: '2026-12-05',
  marketplace: 'ozon',
  productId: 1,
  productName: 'Товар А',
  kind: 'sale',
  quantity: 0,
  amount: 0,
  commission: 0,
  logistics: 0,
  cost: 0,
  isCounted: true,
  isManual: false,
  batches: [],
  ...operation,
})

const createReceipt = (receipt: Partial<Receipt>): Receipt => ({
  id: 1,
  date: '2026-12-01',
  productId: 1,
  productName: 'Товар А',
  quantity: 1,
  unitCost: 0,
  remaining: 0,
  ...receipt,
})

const operations = [
  createOperation({ amount: 3000, commission: 300, logistics: 100, cost: 1800 }),
  createOperation({ kind: 'advertising', amount: 150 }),
  createOperation({ kind: 'return', amount: 1500, commission: 150, logistics: 50, cost: -1000 }),
]
const receipts = [
  createReceipt({ unitCost: 800 }),
  createReceipt({ quantity: 3, unitCost: 1000, remaining: 2 }),
]

const getTotal = (metric: Metric) =>
  getMetricLines(metric, { operations, receipts }).reduce((sum, { amount }) => sum + amount, 0)

test('lines of revenue, expenses and cost add up to profit', () => {
  expect(getTotal('revenue')).toBe(1500)
  expect(getTotal('expenses')).toBe(300 + 100 + 150 - 150 + 50)
  expect(getTotal('cost')).toBe(800)
  expect(getTotal('profit')).toBe(getTotal('revenue') - getTotal('expenses') - getTotal('cost'))
})

test('stock is made of the batches that still have units', () => {
  expect(getMetricLines('stock', { operations, receipts })).toHaveLength(1)
  expect(getTotal('stock')).toBe(2000)
})

test('a product with missing goods stays out of profit and cost but not out of revenue', () => {
  const journal = {
    operations: [createOperation({ amount: 1000, cost: null, isCounted: false })],
    receipts: [],
  }

  expect(getMetricLines('profit', journal)).toHaveLength(0)
  expect(getMetricLines('cost', journal)).toHaveLength(0)
  expect(getMetricLines('revenue', journal)).toHaveLength(1)
})
