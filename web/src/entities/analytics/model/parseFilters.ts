import type { AnalyticsFilters } from './types.ts'

export const DEFAULT_DAYS = 30

export const parseFilters = (query: URLSearchParams): AnalyticsFilters => {
  const [from, to, marketplace] = [query.get('from'), query.get('to'), query.get('marketplace')]
  const hasRange = from !== null && to !== null
  return {
    days: hasRange ? null : Number(query.get('days')) || DEFAULT_DAYS,
    from: hasRange ? from : null,
    to: hasRange ? to : null,
    marketplace: marketplace === 'ozon' || marketplace === 'wildberries' ? marketplace : null,
  }
}
