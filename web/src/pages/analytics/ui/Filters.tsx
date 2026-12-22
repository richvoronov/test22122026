import {
  MARKETPLACE_NAME,
  type AnalyticsFilters,
  type AnalyticsReport,
} from '#entities/analytics/index.ts'
import inputStyles from '#shared/ui/Input.module.css'
import { SegmentedControl } from '#shared/ui/SegmentedControl.tsx'

import styles from './Filters.module.css'

const PERIODS = [
  { value: 7, label: '7 дней' },
  { value: 30, label: '30 дней' },
  { value: 90, label: '90 дней' },
]

const MARKETPLACES = [
  { value: null, label: 'Все площадки' },
  { value: 'ozon' as const, label: MARKETPLACE_NAME.ozon },
  { value: 'wildberries' as const, label: MARKETPLACE_NAME.wildberries },
]

type FiltersProps = {
  filters: AnalyticsFilters
  report: AnalyticsReport | null
  onChange: (patch: Partial<AnalyticsFilters>) => void
}

export const Filters = ({ filters, report, onChange }: FiltersProps) => {
  const from = filters.from ?? report?.from ?? ''
  const to = filters.to ?? report?.to ?? ''

  const handleRangeChange = (range: { from: string; to: string }) => {
    if (range.from && range.to) onChange({ ...range, days: null })
  }

  return (
    <div className={styles.root}>
      <SegmentedControl
        label="Период"
        options={PERIODS}
        value={filters.days}
        onChange={(days) => onChange({ days, from: null, to: null })}
      />
      <div className={styles.range}>
        <input
          type="date"
          className={inputStyles.input}
          aria-label="Начало периода"
          value={from}
          max={to}
          onChange={(event) => handleRangeChange({ from: event.target.value, to })}
        />
        <span aria-hidden="true">–</span>
        <input
          type="date"
          className={inputStyles.input}
          aria-label="Конец периода"
          value={to}
          min={from}
          onChange={(event) => handleRangeChange({ from, to: event.target.value })}
        />
      </div>
      <SegmentedControl
        label="Площадка"
        options={MARKETPLACES}
        value={filters.marketplace}
        onChange={(marketplace) => onChange({ marketplace })}
      />
    </div>
  )
}
