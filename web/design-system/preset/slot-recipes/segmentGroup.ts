import type { SlotRecipeConfig } from '@pandacss/dev'

export const segmentGroupSlotRecipe: Partial<SlotRecipeConfig> = {
  base: {
    root: {
      '--segment-radius': 'radii.lg',
      display: 'flex',
      w: '100%',
      alignItems: 'center',
      p: '2px',
    },
    item: {
      flex: '1',
      justifyContent: 'center',
      fontWeight: 500,
      cursor: 'pointer',
      transitionProperty: 'color',
      transitionDuration: '0.2s',
      _disabled: { cursor: 'not-allowed' },
    },
  },
  variants: {
    size: {
      m: {
        item: {
          fontSizePx: 14,
          lineHeightPx: 16,
          px: '3',
          gap: '1',
          h: '28px',
          whiteSpace: 'nowrap',
        },
      },
    },
  },
  defaultVariants: {
    size: 'm',
  },
  staticCss: ['*'],
}
