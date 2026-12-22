import { abortVar, action, computed, withAsyncData, wrap } from '@reatom/core'

import { filtersComputed, reportResource } from '#entities/analytics/index.ts'
import { request } from '#shared/api/request.ts'

import type { Journal } from './types.ts'

const journalQueryComputed = computed(() => {
  const report = reportResource.data()
  if (!report) return null
  const query = new URLSearchParams({ from: report.from, to: report.to })
  const { marketplace } = filtersComputed()
  if (marketplace) query.set('marketplace', marketplace)
  return query.toString()
}, 'journal.query')

export const journalResource = computed(async () => {
  const query = journalQueryComputed()
  if (query === null) return null
  const { signal } = abortVar.require()
  return await wrap(request<Journal>(`/journal?${query}`, { signal }))
}, 'journal.data').extend(withAsyncData({ initState: null as Journal | null }))

export const refreshReportAction = action(async () => {
  await wrap(Promise.allSettled([reportResource.retry()]))
  await wrap(Promise.allSettled([journalResource.retry()]))
}, 'journal.refreshReport')
