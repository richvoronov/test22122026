import { action, withAsync, wrap } from '@reatom/core'

import { reportResource } from '#entities/analytics/index.ts'
import { request } from '#shared/api/request.ts'

type Cost = { productId: number; effectiveFrom: string; unitCost: number }

export const setCostAction = action(async ({ productId, ...cost }: Cost) => {
  await wrap(
    request(`/products/${productId}/cost`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(cost),
    }),
  )
  await wrap(Promise.allSettled([reportResource.retry()]))
}, 'setCost.save').extend(withAsync())
