import { atom } from '@reatom/core'

import type { Metric } from '#entities/journal/index.ts'

export const openMetricAtom = atom<Metric | null>(null, 'analytics.openMetric')
