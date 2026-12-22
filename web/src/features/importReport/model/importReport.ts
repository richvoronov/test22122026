import {
  abortVar,
  action,
  atom,
  computed,
  reatomBoolean,
  withAsync,
  withAsyncData,
  wrap,
} from '@reatom/core'

import type { Marketplace } from '#entities/analytics/index.ts'
import { refreshReportAction } from '#entities/journal/index.ts'
import { request } from '#shared/api/request.ts'

import type { ImportRecord, ImportResult } from '../api/types.ts'

export const isImportOpenAtom = reatomBoolean(false, 'importReport.isOpen')
export const marketplaceAtom = atom<Marketplace>('ozon', 'importReport.marketplace')
export const resultAtom = atom<ImportResult | null>(null, 'importReport.result')
export const failureAtom = atom<string | null>(null, 'importReport.failure')

export const recentImportsResource = computed(async () => {
  if (!isImportOpenAtom()) return []
  const { signal } = abortVar.require()
  return (await wrap(request<ImportRecord[]>('/imports', { signal }))) ?? []
}, 'importReport.recent').extend(withAsyncData({ initState: [] as ImportRecord[] }))

export const resetResultAction = action(() => {
  resultAtom.set(null)
  failureAtom.set(null)
}, 'importReport.resetResult')

export const openImportAction = action(() => {
  resetResultAction()
  isImportOpenAtom.setTrue()
}, 'importReport.open')

export const changeMarketplaceAction = action((marketplace: Marketplace) => {
  resetResultAction()
  marketplaceAtom.set(marketplace)
}, 'importReport.changeMarketplace')

export const importReportAction = action(async (file: File) => {
  resetResultAction()
  const body = new FormData()
  body.set('file', file)

  try {
    const result = await wrap(
      request<ImportResult>(`/imports/${marketplaceAtom()}`, { method: 'POST', body }),
    )
    resultAtom.set(result)
  } catch (error) {
    failureAtom.set(error instanceof Error ? error.message : 'Не удалось загрузить файл')
    return
  }

  await wrap(Promise.allSettled([refreshReportAction(), recentImportsResource.retry()]))
}, 'importReport.import').extend(withAsync())
