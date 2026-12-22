import { expect, test } from 'vitest'

import { explainSignal } from '../explainSignal.ts'
import { filterProducts } from '../filterProducts.ts'
import { getLosses } from '../getLosses.ts'
import { getPointsChange, getRelativeChange } from '../getChange.ts'
import { sortProducts } from '../sortProducts.ts'
import type { Pnl, Product } from '../types.ts'

const plain = (text: string | undefined) => text?.replaceAll(/\s/g, ' ')

const createPnl = (pnl: Partial<Pnl>): Pnl => ({
  soldUnits: 1,
  returnedUnits: 0,
  revenue: 100_00,
  commission: 0,
  logistics: 0,
  advertising: 0,
  storage: 0,
  otherFees: 0,
  payout: 0,
  costOfGoods: 0,
  uncostedRevenue: 0,
  uncostedContribution: 0,
  isCostKnown: true,
  profit: 0,
  margin: 0,
  returnRate: 0,
  advertisingShare: 0,
  ...pnl,
})

const createProduct = (
  sku: string,
  pnl: Partial<Pnl>,
  product: Partial<Product> = {},
): Product => ({
  id: 1,
  sku,
  name: 'Плед',
  category: 'Дом',
  stock: { units: 0, value: 0 },
  missingUnits: 0,
  unmatchedReturns: 0,
  pnl: createPnl(pnl),
  marketplaces: [],
  signals: [],
  ...product,
})

test('products with unknown profit go last in both directions', () => {
  const products = [
    createProduct('unknown', { profit: null }),
    createProduct('loss', { profit: -5 }),
    createProduct('gain', { profit: 5 }),
  ]
  const getOrder = (isDescending: boolean) =>
    sortProducts(products, { key: 'profit', isDescending }).map(({ sku }) => sku)

  expect(getOrder(true)).toEqual(['gain', 'loss', 'unknown'])
  expect(getOrder(false)).toEqual(['loss', 'gain', 'unknown'])
})

test('search ignores case and looks into the article', () => {
  const products = [createProduct('HOM-1', {}), createProduct('KTC-1', {}, { signals: ['loss'] })]

  expect(filterProducts(products, { query: ' плед', isOnlyWithSignals: false })).toHaveLength(2)
  expect(filterProducts(products, { query: 'hom', isOnlyWithSignals: false })).toHaveLength(1)
  expect(filterProducts(products, { query: 'hom', isOnlyWithSignals: true })).toHaveLength(0)
})

test('change is relative for money and in points for shares', () => {
  expect(plain(getRelativeChange(120, 100)?.text)).toBe('20 %')
  expect(getRelativeChange(80, 100)?.direction).toBe('down')
  expect(plain(getPointsChange(0.29, 0.31)?.text)).toBe('2 п. п.')
})

test('change from a loss or from nothing is not shown', () => {
  expect(getRelativeChange(100, -50)).toBeNull()
  expect(getRelativeChange(100, 0)).toBeNull()
  expect(getPointsChange(0.1, null)).toBeNull()
})

test('a loss names the two largest expenses', () => {
  const product = createProduct('A', { profit: -10_00, costOfGoods: 60_00, logistics: 35_00 })

  expect(plain(explainSignal('loss', product))).toBe(
    'Товар теряет 10 ₽. Больше всего забирают: себестоимость — 60 %, логистика — 35 % выручки.',
  )
})

test('a loss on one marketplace is explained by the difference from the profitable one', () => {
  const sold = { soldUnits: 11, returnedUnits: 1 }
  const product = createProduct(
    'A',
    { profit: 50_00 },
    {
      marketplaces: [
        {
          marketplace: 'wildberries',
          pnl: createPnl({ ...sold, profit: -20_00, revenue: 9_000_00, logistics: 1_500_00 }),
        },
        {
          marketplace: 'ozon',
          pnl: createPnl({ ...sold, profit: 70_00, revenue: 12_000_00, logistics: 500_00 }),
        },
      ],
    },
  )

  expect(plain(explainSignal('marketplaceLoss', product))).toBe(
    'На Wildberries товар теряет 20 ₽, хотя в сумме по площадкам прибылен. По сравнению с Ozon на каждой штуке выручка меньше на 300 ₽, логистика дороже на 100 ₽.',
  )
})

test('losses count every unprofitable pair of a product and a marketplace', () => {
  const products = [
    createProduct(
      'A',
      { profit: 40 },
      {
        marketplaces: [
          { marketplace: 'ozon', pnl: createPnl({ profit: 100 }) },
          { marketplace: 'wildberries', pnl: createPnl({ profit: -60 }) },
        ],
      },
    ),
    createProduct(
      'B',
      { profit: null },
      {
        marketplaces: [{ marketplace: 'ozon', pnl: createPnl({ profit: null }) }],
      },
    ),
  ]

  expect(getLosses(products)).toBe(60)
})

test('a margin just below the threshold does not look equal to it', () => {
  const product = createProduct('A', { margin: 0.0999, costOfGoods: 60_00, commission: 30_00 })

  expect(plain(explainSignal('lowMargin', product))).toContain(
    'Маржа до налогов — 9,99 %, порог — 10 %.',
  )
})
