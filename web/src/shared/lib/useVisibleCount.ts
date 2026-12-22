import { useState } from 'react'

const PAGE_SIZE = 50

export const useVisibleCount = () => {
  const [visibleCount, setVisibleCount] = useState(PAGE_SIZE)
  return [visibleCount, () => setVisibleCount((current) => current + PAGE_SIZE)] as const
}
