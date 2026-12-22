import { ark } from '@ark-ui/react'

import { createStyleContext } from '#styled-system/jsx'
import { table } from '#styled-system/recipes'

const { withProvider, withContext } = createStyleContext(table)

export const Table = {
  Root: withProvider(ark.table, 'root'),
  Head: withContext(ark.thead, 'header'),
  Body: withContext(ark.tbody, 'body'),
  Row: withContext(ark.tr, 'row'),
  ColumnHeader: withContext(ark.th, 'columnHeader'),
  Cell: withContext(ark.td, 'cell'),
}
