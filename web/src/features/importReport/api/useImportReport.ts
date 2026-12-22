import { useMutation, useQueryClient } from '@tanstack/react-query'

import { ANALYTICS_QUERY_KEY, type Marketplace } from '#entities/analytics/index.ts'
import { request } from '#shared/api/request.ts'

import type { ImportResult } from './types.ts'
import { IMPORTS_QUERY_KEY } from './useImports.ts'

export const useImportReport = () => {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: ({ marketplace, file }: { marketplace: Marketplace; file: File }) => {
      const body = new FormData()
      body.set('file', file)
      return request<ImportResult>(`/imports/${marketplace}`, { method: 'POST', body })
    },
    onSuccess: () =>
      Promise.all([
        queryClient.invalidateQueries({ queryKey: [ANALYTICS_QUERY_KEY] }),
        queryClient.invalidateQueries({ queryKey: [IMPORTS_QUERY_KEY] }),
      ]),
  })
}
