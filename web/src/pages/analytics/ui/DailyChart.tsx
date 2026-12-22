import { useEffect, useRef, useState, type KeyboardEvent, type PointerEvent } from 'react'

import { scaleLinear, scalePoint } from '@visx/scale'
import { AreaClosed, LinePath } from '@visx/shape'

import type { Day } from '#entities/analytics/index.ts'
import { formatCompactRubles, formatDay, formatRubles } from '#shared/lib/format.ts'
import { getNiceTicks } from '#shared/lib/getNiceTicks.ts'
import { PAGE_SECTION } from '#shared/model/pageSection.ts'
import { Panel, Table } from '#shared/ui/index.ts'
import { token } from '#styled-system/tokens'

import { CHART_HEIGHT, styles } from './DailyChart.styles.ts'

const MARGIN = { top: 12, right: 12, bottom: 28, left: 64 }
const LABEL_WIDTH = 76

const SERIES = [
  { key: 'revenue', name: 'Выручка', color: token.var('colors.chart.revenue') },
  { key: 'profit', name: 'Прибыль', color: token.var('colors.chart.profit') },
] as const

const useWidth = () => {
  const ref = useRef<HTMLDivElement>(null)
  const [width, setWidth] = useState(0)

  useEffect(() => {
    if (!ref.current) return
    const observer = new ResizeObserver(([entry]) => entry && setWidth(entry.contentRect.width))
    observer.observe(ref.current)
    return () => observer.disconnect()
  }, [])

  return [ref, width] as const
}

const clamp = (index: number, length: number) => Math.min(length - 1, Math.max(0, index))

export const DailyChart = ({ days }: { days: Day[] }) => {
  const [ref, width] = useWidth()
  const [activeDate, setActiveDate] = useState<string | null>(null)

  const values = days.flatMap(({ revenue, profit }) => [revenue, profit])
  const ticks = getNiceTicks(Math.min(0, ...values), Math.max(0, ...values))
  const plotWidth = Math.max(1, width - MARGIN.left - MARGIN.right)

  const xScale = scalePoint({
    domain: days.map(({ date }) => date),
    range: [MARGIN.left, MARGIN.left + plotWidth],
  })
  const yScale = scaleLinear({
    domain: [ticks[0] ?? 0, ticks.at(-1) ?? 0],
    range: [CHART_HEIGHT - MARGIN.bottom, MARGIN.top],
  })
  const getX = ({ date }: Day) => xScale(date) ?? MARGIN.left

  const activeIndex = days.findIndex(({ date }) => date === activeDate)
  const activeDay = days[activeIndex]
  const labelStep = Math.max(1, Math.ceil((days.length * LABEL_WIDTH) / plotWidth))

  const handlePointerMove = (event: PointerEvent<SVGSVGElement>) => {
    const x = event.clientX - event.currentTarget.getBoundingClientRect().left - MARGIN.left
    const index = Math.round((x / plotWidth) * (days.length - 1))
    setActiveDate(days[clamp(index, days.length)]?.date ?? null)
  }

  const handleKeyDown = (event: KeyboardEvent) => {
    const shift = { ArrowLeft: -1, ArrowRight: 1 }[event.key]
    if (shift === undefined) return
    event.preventDefault()
    const index = activeIndex < 0 ? days.length - 1 : activeIndex + shift
    setActiveDate(days[clamp(index, days.length)]?.date ?? null)
  }

  return (
    <Panel
      id={PAGE_SECTION.Days}
      title="По дням"
      actions={
        <ul className={styles.legend}>
          {SERIES.map(({ key, name, color }) => (
            <li key={key} className={styles.legendItem}>
              <span className={styles.key} style={{ background: color }} />
              {name}
            </li>
          ))}
        </ul>
      }
    >
      <div className={styles.card}>
        <div ref={ref} className={styles.plot}>
          {width > 0 && (
            <svg
              className={styles.svg}
              width={width}
              height={CHART_HEIGHT}
              tabIndex={0}
              role="img"
              aria-label="График выручки и прибыли. Стрелки влево и вправо переключают дни"
              onPointerMove={handlePointerMove}
              onPointerLeave={() => setActiveDate(null)}
              onKeyDown={handleKeyDown}
              onBlur={() => setActiveDate(null)}
            >
              {ticks.map((tick) => (
                <g key={tick}>
                  <line
                    x1={MARGIN.left}
                    x2={MARGIN.left + plotWidth}
                    y1={yScale(tick)}
                    y2={yScale(tick)}
                    stroke={token.var(tick === 0 ? 'colors.chart.axis' : 'colors.chart.grid')}
                  />
                  <text
                    className={styles.axisLabel}
                    x={MARGIN.left - 10}
                    y={yScale(tick)}
                    dy="0.32em"
                    textAnchor="end"
                  >
                    {formatCompactRubles(tick)}
                  </text>
                </g>
              ))}
              {days.map(
                (day, index) =>
                  (days.length - 1 - index) % labelStep === 0 && (
                    <text
                      key={day.date}
                      className={styles.axisLabel}
                      x={getX(day)}
                      y={CHART_HEIGHT - 6}
                      textAnchor={index === days.length - 1 ? 'end' : 'middle'}
                    >
                      {formatDay(day.date)}
                    </text>
                  ),
              )}
              <AreaClosed
                data={days}
                x={getX}
                y={(day) => yScale(day.profit)}
                y0={yScale(0)}
                yScale={yScale}
                fill={token.var('colors.chart.profit')}
                fillOpacity={0.1}
              />
              {activeDay && (
                <line
                  x1={getX(activeDay)}
                  x2={getX(activeDay)}
                  y1={MARGIN.top}
                  y2={CHART_HEIGHT - MARGIN.bottom}
                  stroke={token.var('colors.chart.axis')}
                />
              )}
              {SERIES.map(({ key, color }) => (
                <g key={key}>
                  <LinePath
                    data={days}
                    x={getX}
                    y={(day) => yScale(day[key])}
                    stroke={color}
                    strokeWidth={2}
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                  {(activeDay ?? (days.length === 1 ? days[0] : undefined)) && (
                    <circle
                      cx={getX(activeDay ?? days[0]!)}
                      cy={yScale((activeDay ?? days[0]!)[key])}
                      r={5}
                      fill={color}
                      stroke={token.var('colors.bg.panel')}
                      strokeWidth={2}
                    />
                  )}
                </g>
              ))}
            </svg>
          )}
          {activeDay && (
            <div
              className={styles.tooltip}
              role="status"
              data-side={getX(activeDay) > width / 2 ? 'left' : 'right'}
              style={{ left: getX(activeDay) }}
            >
              <p className={styles.tooltipDate}>{formatDay(activeDay.date)}</p>
              {SERIES.map(({ key, name, color }) => (
                <p key={key} className={styles.legendItem}>
                  <span className={styles.key} style={{ background: color }} />
                  <strong>{formatRubles(activeDay[key])}</strong>
                  <span className={styles.tooltipName}>{name.toLowerCase()}</span>
                </p>
              ))}
            </div>
          )}
        </div>

        <details className={styles.details}>
          <summary>Показать таблицей</summary>
          <div className={styles.scroll}>
            <Table.Root size="sm">
              <Table.Head>
                <Table.Row>
                  <Table.ColumnHeader>День</Table.ColumnHeader>
                  <Table.ColumnHeader textAlign="end">Выручка</Table.ColumnHeader>
                  <Table.ColumnHeader textAlign="end">Прибыль</Table.ColumnHeader>
                </Table.Row>
              </Table.Head>
              <Table.Body>
                {days.toReversed().map(({ date, revenue, profit }) => (
                  <Table.Row key={date}>
                    <Table.Cell>{formatDay(date)}</Table.Cell>
                    <Table.Cell textAlign="end">{formatRubles(revenue)}</Table.Cell>
                    <Table.Cell textAlign="end">{formatRubles(profit)}</Table.Cell>
                  </Table.Row>
                ))}
              </Table.Body>
            </Table.Root>
          </div>
        </details>
      </div>
    </Panel>
  )
}
