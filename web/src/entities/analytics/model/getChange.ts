import { formatShare } from '#shared/lib/format.ts'

export type Change = { text: string; direction: 'up' | 'down' | 'same' }

const getDirection = (difference: number): Change['direction'] => {
  if (difference === 0) return 'same'
  return difference > 0 ? 'up' : 'down'
}

export const getRelativeChange = (
  current: number | null,
  previous: number | null,
): Change | null => {
  if (current === null || previous === null || previous <= 0) return null
  const share = Math.round(((current - previous) / previous) * 1000) / 1000
  return { text: formatShare(Math.abs(share)), direction: getDirection(share) }
}

export const getPointsChange = (current: number | null, previous: number | null): Change | null => {
  if (current === null || previous === null) return null
  const share = Math.round((current - previous) * 1000) / 1000
  return {
    text: formatShare(Math.abs(share)).replace('%', 'п.\u00a0п.'),
    direction: getDirection(share),
  }
}
