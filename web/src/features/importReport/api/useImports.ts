import { useQuery } from '@tanstack/react-query'

import { request } from '#shared/api/request.ts'

import type { ImportRecord } from './types.ts'

export const IMPORTS_QUERY_KEY = 'imports'

export const useImports = () =>
  useQuery({
    queryKey: [IMPORTS_QUERY_KEY],
    queryFn: ({ signal }) => request<ImportRecord[]>('/imports', { signal }),
  })
