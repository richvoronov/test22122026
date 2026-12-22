import { definePattern } from '@pandacss/dev'

export const flexPattern = definePattern({
  description: 'Флекс-контейнер: направление, выравнивание, перенос и flex-свойства',
  properties: {
    align: { type: 'property', value: 'alignItems' },
    justify: { type: 'property', value: 'justifyContent' },
    direction: { type: 'property', value: 'flexDirection' },
    wrap: { type: 'property', value: 'flexWrap' },
    basis: { type: 'property', value: 'flexBasis' },
    grow: { type: 'property', value: 'flexGrow' },
    shrink: { type: 'property', value: 'flexShrink' },
    inline: { type: 'boolean' },
  },
  transform(props) {
    const { direction, align, justify, wrap, basis, grow, shrink, inline, ...rest } = props

    return {
      display: inline ? 'inline-flex' : 'flex',
      flexDirection: direction,
      alignItems: align,
      justifyContent: justify,
      flexWrap: wrap,
      flexBasis: basis,
      flexGrow: grow,
      flexShrink: shrink,
      ...rest,
    }
  },
})
