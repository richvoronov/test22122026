import type { SlotRecipeConfig } from '@pandacss/dev'

export const cardSlotRecipe: Partial<SlotRecipeConfig> = {
  base: {
    root: {
      display: 'block',
      borderRadius: '2xl',
      background: 'bg.panel',
    },
  },
  variants: {
    size: {
      s: { root: { padding: '16px' } },
      m: { root: { padding: '20px 26px 26px' } },
      l: { root: { padding: '30px', borderRadius: '4xl' } },
    },
    variant: {
      outline: { root: { borderWidth: '0', borderColor: 'transparent' } },
      elevated: { root: { background: 'bg.panel', boxShadow: 'none' } },
      subtle: { root: { background: 'bg.panel' } },
    },
    view: {
      outlined: { root: { borderWidth: '1px', borderColor: 'border' } },
      filled: {},
      raised: { root: { boxShadow: 'cardRaised1' } },
    },
    resetPadding: { true: { root: { padding: '0' } } },
    selectable: {
      true: {
        root: {
          cursor: 'pointer',
          transitionProperty: 'border-color',
          transitionDuration: '0.15s',
          _hover: { borderColor: 'accent.main' },
        },
      },
    },
  },
  compoundVariants: [{ size: 'l', view: 'raised', css: { root: { boxShadow: 'cardRaised2' } } }],
  defaultVariants: { view: 'outlined', variant: 'elevated', size: 'm' },
  staticCss: ['*'],
}
