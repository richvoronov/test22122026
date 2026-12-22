import { useMutation, useQueryClient } from '@tanstack/react-query'

import { ANALYTICS_QUERY_KEY } from '#entities/analytics/index.ts'
import { request } from '#shared/api/request.ts'

type Cost = { effectiveFrom: string; unitCost: number }

export const useSetCost = (productId: number) => {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (cost: Cost) =>
      request(`/products/${productId}/cost`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(cost),
      }),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: [ANALYTICS_QUERY_KEY] }),
  })
}
