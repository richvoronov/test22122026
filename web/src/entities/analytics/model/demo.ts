import { abortVar, computed, withAsyncData, wrap } from '@reatom/core'

import { request } from '#shared/api/request.ts'

type DemoDataset = 'assignment' | 'large'

export const demoDatasetResource = computed(async () => {
  const { signal } = abortVar.require()
  const about = await wrap(request<{ demoDataset: DemoDataset | null }>('/about', { signal }))
  return about?.demoDataset ?? null
}, 'analytics.demoDataset').extend(withAsyncData({ initState: null as DemoDataset | null }))
