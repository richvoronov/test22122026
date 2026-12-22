import { abortVar, action, computed, urlAtom, withAsyncData, wrap } from '@reatom/core'

import { request } from '#shared/api/request.ts'

import { parseFilters } from './parseFilters.ts'
import { serializeFilters } from './serializeFilters.ts'
import type { AnalyticsFilters, AnalyticsReport } from './types.ts'

const filtersQueryComputed = computed(
  () => serializeFilters(parseFilters(urlAtom().searchParams)),
  'analytics.filtersQuery',
)

export const filtersComputed = computed(
  () => parseFilters(new URLSearchParams(filtersQueryComputed())),
  'analytics.filters',
)

export const changeFiltersAction = action((patch: Partial<AnalyticsFilters>) => {
  const url = new URL(urlAtom())
  url.search = serializeFilters({ ...filtersComputed(), ...patch })
  urlAtom.set(url)
}, 'analytics.changeFilters')

export const reportResource = computed(async () => {
  const { signal } = abortVar.require()
  return await wrap(request<AnalyticsReport>(`/analytics?${filtersQueryComputed()}`, { signal }))
}, 'analytics.report').extend(
  withAsyncData({ initState: undefined as AnalyticsReport | null | undefined, status: true }),
)
