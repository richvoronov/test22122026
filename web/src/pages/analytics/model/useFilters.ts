import { useEffect, useState } from 'react'

import type { AnalyticsFilters } from '#entities/analytics/index.ts'

export const DEFAULT_DAYS = 30

const readFilters = (): AnalyticsFilters => {
  const query = new URLSearchParams(location.search)
  const [from, to, marketplace] = [query.get('from'), query.get('to'), query.get('marketplace')]
  const hasRange = from !== null && to !== null
  return {
    days: hasRange ? null : Number(query.get('days')) || DEFAULT_DAYS,
    from: hasRange ? from : null,
    to: hasRange ? to : null,
    marketplace: marketplace === 'ozon' || marketplace === 'wildberries' ? marketplace : null,
  }
}

export const useFilters = () => {
  const [filters, setFilters] = useState(readFilters)

  useEffect(() => {
    const handleHistoryChange = () => setFilters(readFilters())
    window.addEventListener('popstate', handleHistoryChange)
    return () => window.removeEventListener('popstate', handleHistoryChange)
  }, [])

  const changeFilters = (patch: Partial<AnalyticsFilters>) => {
    const next = { ...filters, ...patch }
    const query = new URLSearchParams()
    for (const [name, value] of Object.entries(next)) {
      if (value !== null) query.set(name, String(value))
    }
    history.pushState(null, '', `?${query}`)
    setFilters(next)
  }

  return [filters, changeFilters] as const
}
