import {
  abortVar,
  action,
  atom,
  computed,
  reatomBoolean,
  withAsync,
  withAsyncData,
  wrap,
} from '@reatom/core'

import type { Marketplace } from '#entities/analytics/index.ts'
import { refreshReportAction } from '#entities/journal/index.ts'
import { request } from '#shared/api/request.ts'

import { postOnce } from './postOnce.ts'

export type OperationType = 'sale' | 'receipt'
type ProductOption = { id: number; sku: string; name: string }

export type NewReceipt = { productId: number; date: string; quantity: number; unitCost: number }
export type NewSale = {
  marketplace: Marketplace
  productId: number
  date: string
  quantity: number
  unitPrice: number
  commission: number
  logistics: number
  advertising: number
}

export const isAddOpenAtom = reatomBoolean(false, 'addOperation.isOpen')
export const operationTypeAtom = atom<OperationType>('sale', 'addOperation.type')

export const openAddAction = action((type: OperationType) => {
  operationTypeAtom.set(type)
  isAddOpenAtom.setTrue()
}, 'addOperation.open')

export const productOptionsResource = computed(async () => {
  if (!isAddOpenAtom()) return []
  const { signal } = abortVar.require()
  return (await wrap(request<ProductOption[]>('/products', { signal }))) ?? []
}, 'addOperation.products').extend(withAsyncData({ initState: [] as ProductOption[] }))

export const addReceiptAction = action(async (receipt: NewReceipt) => {
  await wrap(postOnce('/receipts', receipt))
  await wrap(refreshReportAction())
}, 'addOperation.addReceipt').extend(withAsync())

export const addSaleAction = action(async (sale: NewSale) => {
  const added = await wrap(postOnce<{ missingUnits: number }>('/sales', sale))
  await wrap(refreshReportAction())
  return added?.missingUnits ?? 0
}, 'addOperation.addSale').extend(withAsync())
