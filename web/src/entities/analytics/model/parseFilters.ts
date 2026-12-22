import { isIsoDate } from '#shared/lib/isIsoDate.ts'

import type { AnalyticsFilters } from './types.ts'

const DEFAULT_DAYS = 30
const MAX_DAYS = 366

const parseDays = (text: string | null): number => {
  const days = Number(text)
  return Number.isInteger(days) && days >= 1 && days <= MAX_DAYS ? days : DEFAULT_DAYS
}

export const parseFilters = (query: URLSearchParams): AnalyticsFilters => {
  const [from, to, marketplace] = [query.get('from'), query.get('to'), query.get('marketplace')]
  const hasRange = from !== null && to !== null && isIsoDate(from) && isIsoDate(to) && from <= to
  return {
    days: hasRange ? null : parseDays(query.get('days')),
    from: hasRange ? from : null,
    to: hasRange ? to : null,
    marketplace: marketplace === 'ozon' || marketplace === 'wildberries' ? marketplace : null,
  }
}
