import { definePattern } from '@pandacss/dev'

import { gridPatternProperties } from './gridProperties.ts'

export const gridPattern = definePattern({
  description: 'Грид-контейнер с произвольным шаблоном колонок, строк и областей',
  properties: {
    ...gridPatternProperties,
    columns: { type: 'number' },
    minChildWidth: { type: 'token', value: 'sizes', property: 'width' },
  },
  defaultValues: {},
  transform(props, { map, isCssUnit }) {
    const {
      columns,
      minChildWidth,
      templateColumns,
      templateRows,
      templateAreas,
      autoFlow,
      autoRows,
      autoColumns,
      column,
      row,
      inline,
      ...rest
    } = props

    const isSet = (value: unknown) => value !== undefined && value !== null

    const toTrackSize = (value: string) =>
      isCssUnit(value) ? value : `token(sizes.${value}, ${value})`

    const resolveTemplateColumns = () => {
      if (isSet(minChildWidth)) {
        return map(minChildWidth, (value) => `repeat(auto-fit, minmax(${toTrackSize(value)}, 1fr))`)
      }

      if (isSet(columns)) {
        return map(columns, (value) => `repeat(${value}, minmax(0, 1fr))`)
      }

      return templateColumns
    }

    return {
      display: inline ? 'inline-grid' : 'grid',
      gridTemplateColumns: resolveTemplateColumns(),
      gridTemplateRows: templateRows,
      gridTemplateAreas: templateAreas,
      gridAutoFlow: autoFlow,
      gridAutoRows: autoRows,
      gridAutoColumns: autoColumns,
      gridColumn: column,
      gridRow: row,
      ...rest,
    }
  },
})
