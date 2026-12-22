import { reatomComponent } from '@reatom/react'

import {
  changeFiltersAction,
  filtersComputed,
  MARKETPLACE_NAME,
  reportResource,
} from '#entities/analytics/index.ts'
import { Input, SegmentGroup } from '#shared/ui/index.ts'

import { styles } from './Filters.styles.ts'

const PERIODS = ['7', '30', '90'].map((value) => ({ value, label: `${value} дней` }))

const MARKETPLACES = [
  { value: 'all' as const, label: 'Все площадки' },
  { value: 'ozon' as const, label: MARKETPLACE_NAME.ozon },
  { value: 'wildberries' as const, label: MARKETPLACE_NAME.wildberries },
]

export const Filters = reatomComponent(() => {
  const filters = filtersComputed()
  const report = reportResource.data()
  const from = filters.from ?? report?.from ?? ''
  const to = filters.to ?? report?.to ?? ''

  const handleRangeChange = (range: { from: string; to: string }) => {
    if (range.from && range.to) changeFiltersAction({ ...range, days: null })
  }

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
      <div className={styles.range}>
        <Input
          className={styles.date}
          type="date"
          aria-label="Начало периода"
          value={from}
          max={to}
          onChange={(event) => handleRangeChange({ from: event.target.value, to })}
        />
        <span aria-hidden="true">–</span>
        <Input
          className={styles.date}
          type="date"
          aria-label="Конец периода"
          value={to}
          min={from}
          onChange={(event) => handleRangeChange({ from, to: event.target.value })}
        />
      </div>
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
