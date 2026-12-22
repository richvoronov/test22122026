import { abortVar, computed, withAsyncData, wrap } from '@reatom/core'

import { request } from '#shared/api/request.ts'

export const isDemoResource = computed(async () => {
  const { signal } = abortVar.require()
  const about = await wrap(request<{ isDemo: boolean }>('/about', { signal }))
  return about?.isDemo ?? false
}, 'analytics.isDemo').extend(withAsyncData({ initState: false }))
