import type { Marketplace } from '#entities/analytics/index.ts'

export type OperationKind = 'sale' | 'return' | 'advertising' | 'storage' | 'otherFee'

export type UsedBatch = { receiptId: number; date: string; quantity: number; unitCost: number }

export type Operation = {
  id: number
  number: string
  date: string
  marketplace: Marketplace
  productId: number
  productName: string
  kind: OperationKind
  quantity: number
  amount: number
  commission: number
  logistics: number
  cost: number | null
  isCounted: boolean
  isManual: boolean
  batches: UsedBatch[]
}

export type Receipt = {
  id: number
  date: string
  productId: number
  productName: string
  quantity: number
  unitCost: number
  remaining: number
}

export type Journal = { from: string; to: string; operations: Operation[]; receipts: Receipt[] }
