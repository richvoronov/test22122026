import { keepPreviousData, useQuery } from '@tanstack/react-query'

import { request } from '#shared/api/request.ts'

import type { AnalyticsFilters, AnalyticsReport } from '../model/types.ts'

export const ANALYTICS_QUERY_KEY = 'analytics'

export const useAnalytics = (filters: AnalyticsFilters) => {
  const query = new URLSearchParams(
    Object.entries(filters).flatMap(([name, value]) =>
      value === null ? [] : [[name, String(value)]],
    ),
  ).toString()

  return useQuery({
    queryKey: [ANALYTICS_QUERY_KEY, query],
    queryFn: ({ signal }) => request<AnalyticsReport>(`/analytics?${query}`, { signal }),
    placeholderData: keepPreviousData,
  })
}
