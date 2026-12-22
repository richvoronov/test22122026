import { definePattern } from '@pandacss/dev'

export const gridItemPattern = definePattern({
  description: 'Ячейка грида: занимаемые колонки и строки либо именованная область',
  properties: {
    area: { type: 'property', value: 'gridArea' },
    colSpan: { type: 'number' },
    rowSpan: { type: 'number' },
    colStart: { type: 'number' },
    rowStart: { type: 'number' },
    colEnd: { type: 'number' },
    rowEnd: { type: 'number' },
  },
  transform(props, { map }) {
    const { area, colSpan, rowSpan, colStart, rowStart, colEnd, rowEnd, ...rest } = props

    const isSet = (value: unknown) => value !== undefined && value !== null
    const toSpan = (value: string) => (value === 'auto' ? value : `span ${value}`)

    return {
      gridArea: area,
      gridColumn: isSet(colSpan) ? map(colSpan, toSpan) : undefined,
      gridRow: isSet(rowSpan) ? map(rowSpan, toSpan) : undefined,
      gridColumnStart: colStart,
      gridColumnEnd: colEnd,
      gridRowStart: rowStart,
      gridRowEnd: rowEnd,
      ...rest,
    }
  },
})
