import type { PatternProperties } from '@pandacss/dev'

export const gridPatternProperties = {
  templateColumns: { type: 'property', value: 'gridTemplateColumns' },
  templateRows: { type: 'property', value: 'gridTemplateRows' },
  templateAreas: { type: 'property', value: 'gridTemplateAreas' },
  autoFlow: { type: 'property', value: 'gridAutoFlow' },
  autoRows: { type: 'property', value: 'gridAutoRows' },
  autoColumns: { type: 'property', value: 'gridAutoColumns' },
  column: { type: 'property', value: 'gridColumn' },
  row: { type: 'property', value: 'gridRow' },
  inline: { type: 'boolean' },
} satisfies PatternProperties
