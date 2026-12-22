import type { AnalyticsFilters } from './types.ts'

export const serializeFilters = (filters: AnalyticsFilters): string =>
  new URLSearchParams(
    Object.entries(filters).flatMap(([name, value]) =>
      value === null ? [] : [[name, String(value)]],
    ),
  ).toString()
