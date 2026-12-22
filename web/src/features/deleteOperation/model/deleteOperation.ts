import { action, atom, withAsync, wrap } from '@reatom/core'

import { refreshReportAction } from '#entities/journal/index.ts'
import { request } from '#shared/api/request.ts'

export const deleteFailureAtom = atom<string | null>(null, 'deleteOperation.failure')

export const deleteOperationAction = action(async (path: string) => {
  deleteFailureAtom.set(null)
  try {
    await wrap(request(path, { method: 'DELETE' }))
  } catch (error) {
    deleteFailureAtom.set(error instanceof Error ? error.message : 'Не удалось удалить')
    return
  }
  await wrap(refreshReportAction())
}, 'deleteOperation.delete').extend(withAsync())
