import { reatomComponent } from '@reatom/react'

import {
  changeFiltersAction,
  filtersComputed,
  MARKETPLACE_NAME,
  reportResource,
} from '#entities/analytics/index.ts'
import { SegmentGroup } from '#shared/ui/index.ts'

import { DateRange } from './DateRange.tsx'
import { styles } from './Filters.styles.ts'

const PERIODS = ['7', '30', '90'].map((value) => ({ value, label: `${value} дней` }))

const MARKETPLACES = [
  { value: 'all' as const, label: 'Все площадки' },
  { value: 'ozon' as const, label: MARKETPLACE_NAME.ozon },
  { value: 'wildberries' as const, label: MARKETPLACE_NAME.wildberries },
]

const handleRangeChange = (range: { from: string; to: string }) =>
  changeFiltersAction({ ...range, days: null })

export const Filters = reatomComponent(() => {
  const filters = filtersComputed()
  const report = reportResource.data()
  return (
    <div className={styles.root}>
      <SegmentGroup
        aria-label="Период"
        className={styles.segments}
        items={PERIODS}
        value={filters.days === null ? null : String(filters.days)}
        onValueChange={({ value }) =>
          changeFiltersAction({ days: Number(value), from: null, to: null })
        }
      />
      <DateRange
        from={filters.from ?? report?.from ?? ''}
        to={filters.to ?? report?.to ?? ''}
        onChange={handleRangeChange}
      />
      <SegmentGroup
        aria-label="Площадка"
        className={styles.segments}
        items={MARKETPLACES}
        value={filters.marketplace ?? 'all'}
        onValueChange={({ value }) =>
          changeFiltersAction({ marketplace: value === 'all' ? null : value })
        }
      />
    </div>
  )
}, 'Filters')
