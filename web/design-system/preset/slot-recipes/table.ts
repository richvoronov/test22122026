import type { SlotRecipeConfig } from '@pandacss/dev'

export const tableSlotRecipe: Partial<SlotRecipeConfig> = {
  variants: {
    interactive: {
      true: {
        body: {
          '& tr': { cursor: 'pointer' },
        },
      },
    },
  },
  staticCss: ['*'],
}
