import { useState, type KeyboardEvent, type PointerEvent } from 'react'

import type { Day } from '#entities/analytics/index.ts'
import { formatCompactRubles, formatDay, formatRubles } from '#shared/lib/format.ts'
import { getNiceTicks } from '#shared/lib/getNiceTicks.ts'
import { useElementWidth } from '#shared/lib/useElementWidth.ts'

import styles from './DailyChart.module.css'

const HEIGHT = 340
const MARGIN = { top: 12, right: 12, bottom: 28, left: 64 }
const LABEL_WIDTH = 72

const SERIES = [
  { key: 'revenue', name: 'Выручка', className: styles.revenue },
  { key: 'profit', name: 'Прибыль', className: styles.profit },
] as const

export const DailyChart = ({ days }: { days: Day[] }) => {
  const [ref, width] = useElementWidth<HTMLDivElement>()
  const [activeIndex, setActiveIndex] = useState<number | null>(null)

  const values = days.flatMap(({ revenue, profit }) => [revenue, profit])
  const ticks = getNiceTicks(Math.min(0, ...values), Math.max(0, ...values))
  const [bottom, top] = [ticks[0] ?? 0, ticks.at(-1) ?? 0]

  const plotWidth = Math.max(0, width - MARGIN.left - MARGIN.right)
  const plotHeight = HEIGHT - MARGIN.top - MARGIN.bottom
  const getX = (index: number) =>
    MARGIN.left + (days.length > 1 ? (index / (days.length - 1)) * plotWidth : plotWidth / 2)
  const getY = (value: number) =>
    MARGIN.top + (top === bottom ? plotHeight : ((top - value) / (top - bottom)) * plotHeight)

  const labelStep = Math.max(1, Math.ceil((days.length * LABEL_WIDTH) / Math.max(plotWidth, 1)))
  const activeDay = activeIndex === null ? undefined : days[activeIndex]

  const handlePointerMove = (event: PointerEvent<SVGSVGElement>) => {
    const x = event.clientX - event.currentTarget.getBoundingClientRect().left - MARGIN.left
    const index = Math.round((x / Math.max(plotWidth, 1)) * (days.length - 1))
    setActiveIndex(Math.min(days.length - 1, Math.max(0, index)))
  }

  const handleKeyDown = (event: KeyboardEvent) => {
    const shift = { ArrowLeft: -1, ArrowRight: 1 }[event.key]
    if (shift === undefined) return
    event.preventDefault()
    setActiveIndex((index) =>
      Math.min(days.length - 1, Math.max(0, (index ?? days.length - 1) + shift)),
    )
  }

  return (
    <section className={styles.root} aria-label="Динамика по дням">
      <header className={styles.header}>
        <h2>По дням</h2>
        <ul className={styles.legend}>
          {SERIES.map(({ key, name, className }) => (
            <li key={key} className={className}>
              {name}
            </li>
          ))}
        </ul>
      </header>

      <div ref={ref} className={styles.plot}>
        {width > 0 && (
          <svg
            width={width}
            height={HEIGHT}
            tabIndex={0}
            role="img"
            aria-label="График выручки и прибыли. Стрелки влево и вправо переключают дни"
            onPointerMove={handlePointerMove}
            onPointerLeave={() => setActiveIndex(null)}
            onKeyDown={handleKeyDown}
            onBlur={() => setActiveIndex(null)}
          >
            {ticks.map((tick) => (
              <g key={tick}>
                <line
                  className={tick === 0 ? styles.axis : styles.grid}
                  x1={MARGIN.left}
                  x2={width - MARGIN.right}
                  y1={getY(tick)}
                  y2={getY(tick)}
                />
                <text
                  className={styles.label}
                  x={MARGIN.left - 10}
                  y={getY(tick)}
                  dy="0.32em"
                  textAnchor="end"
                >
                  {formatCompactRubles(tick)}
                </text>
              </g>
            ))}
            {days.map(
              ({ date }, index) =>
                (days.length - 1 - index) % labelStep === 0 && (
                  <text
                    key={date}
                    className={styles.label}
                    x={getX(index)}
                    y={HEIGHT - 6}
                    textAnchor={index === days.length - 1 ? 'end' : 'middle'}
                  >
                    {formatDay(date)}
                  </text>
                ),
            )}
            {activeIndex !== null && (
              <line
                className={styles.axis}
                x1={getX(activeIndex)}
                x2={getX(activeIndex)}
                y1={MARGIN.top}
                y2={HEIGHT - MARGIN.bottom}
              />
            )}
            {SERIES.map(({ key, className }) => (
              <g key={key} className={className}>
                <polyline
                  className={styles.line}
                  points={days.map((day, index) => `${getX(index)},${getY(day[key])}`).join(' ')}
                />
                {(activeIndex !== null || days.length === 1) && (
                  <circle
                    className={styles.dot}
                    cx={getX(activeIndex ?? 0)}
                    cy={getY(days[activeIndex ?? 0]?.[key] ?? 0)}
                    r={5}
                  />
                )}
              </g>
            ))}
          </svg>
        )}
        {activeDay && activeIndex !== null && (
          <div
            className={styles.tooltip}
            role="status"
            data-side={getX(activeIndex) > width / 2 ? 'left' : 'right'}
            style={{ left: getX(activeIndex) }}
          >
            <p className={styles.date}>{formatDay(activeDay.date)}</p>
            {SERIES.map(({ key, name, className }) => (
              <p key={key} className={className}>
                <strong>{formatRubles(activeDay[key])}</strong> {name.toLowerCase()}
              </p>
            ))}
          </div>
        )}
      </div>

      <details className={styles.details}>
        <summary>Показать таблицей</summary>
        <div className={styles.scroll}>
          <table>
            <thead>
              <tr>
                <th scope="col">День</th>
                <th scope="col">Выручка</th>
                <th scope="col">Прибыль</th>
              </tr>
            </thead>
            <tbody>
              {days.toReversed().map(({ date, revenue, profit }) => (
                <tr key={date}>
                  <th scope="row">{formatDay(date)}</th>
                  <td>{formatRubles(revenue)}</td>
                  <td>{formatRubles(profit)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </details>
    </section>
  )
}
