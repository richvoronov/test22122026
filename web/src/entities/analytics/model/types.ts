export type Marketplace = 'ozon' | 'wildberries'

export type ProductSignal =
  'missingCost' | 'loss' | 'marketplaceLoss' | 'lowMargin' | 'highReturns' | 'highAdvertising'

export type Pnl = {
  soldUnits: number
  returnedUnits: number
  revenue: number
  commission: number
  logistics: number
  advertising: number
  storage: number
  otherFees: number
  costOfGoods: number
  payout: number
  uncostedRevenue: number
  uncostedContribution: number
  isCostKnown: boolean
  profit: number | null
  margin: number | null
  returnRate: number | null
  advertisingShare: number | null
}

export type MarketplacePnl = { marketplace: Marketplace; pnl: Pnl }

export type Day = { date: string; revenue: number; profit: number }

export type Product = {
  id: number
  sku: string
  name: string
  category: string
  unitCost: number | null
  costs: { effectiveFrom: string; unitCost: number }[]
  pnl: Pnl
  marketplaces: MarketplacePnl[]
  signals: ProductSignal[]
}

export type AnalyticsReport = {
  from: string
  to: string
  dataFrom: string
  dataTo: string
  totals: Pnl
  previousTotals: Pnl | null
  marketplaces: MarketplacePnl[]
  days: Day[]
  products: Product[]
}

export type AnalyticsFilters = {
  days: number | null
  from: string | null
  to: string | null
  marketplace: Marketplace | null
}
