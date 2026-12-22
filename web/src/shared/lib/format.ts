const rubles = new Intl.NumberFormat('ru-RU', { maximumFractionDigits: 0 })
const exactRubles = new Intl.NumberFormat('ru-RU', { style: 'currency', currency: 'RUB' })
const compact = new Intl.NumberFormat('ru-RU', { notation: 'compact', maximumFractionDigits: 1 })
const decimal = new Intl.NumberFormat('ru-RU', { maximumFractionDigits: 1 })
const preciseDecimal = new Intl.NumberFormat('ru-RU', { maximumFractionDigits: 2 })
const dayMonth = new Intl.DateTimeFormat('ru-RU', {
  day: 'numeric',
  month: 'short',
  timeZone: 'UTC',
})
const fullDay = new Intl.DateTimeFormat('ru-RU', { dateStyle: 'long', timeZone: 'UTC' })
const dateTime = new Intl.DateTimeFormat('ru-RU', { dateStyle: 'medium', timeStyle: 'short' })

const NBSP = '\u00a0'
export const NO_VALUE = '—'

const withMinus = (text: string): string => text.replace('-', '−')
const withoutNegativeZero = (value: number): number => (value === 0 ? 0 : value)

export const formatRubles = (kopecks: number | null): string =>
  kopecks === null
    ? NO_VALUE
    : withMinus(`${rubles.format(withoutNegativeZero(Math.round(kopecks / 100)))}${NBSP}₽`)

export const formatExactRubles = (kopecks: number): string =>
  withMinus(exactRubles.format(kopecks / 100).replace(/,00(?=\s)/, ''))

export const formatUnits = (units: number): string => `${rubles.format(units)}${NBSP}шт.`

export const formatCompactRubles = (kopecks: number): string =>
  withMinus(compact.format(kopecks / 100))

export const formatShare = (share: number | null): string =>
  share === null
    ? NO_VALUE
    : withMinus(`${decimal.format(withoutNegativeZero(Math.round(share * 1000) / 10))}${NBSP}%`)

export const formatPreciseShare = (share: number | null): string =>
  share === null ? NO_VALUE : withMinus(`${preciseDecimal.format(share * 100)}${NBSP}%`)

export const formatDay = (isoDate: string): string =>
  dayMonth.format(new Date(isoDate)).replace(' ', NBSP)

export const formatFullDay = (isoDate: string): string => fullDay.format(new Date(isoDate))

export const formatDateTime = (isoDate: string): string => dateTime.format(new Date(isoDate))
