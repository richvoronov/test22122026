import type { RecipeConfig } from '@pandacss/dev'

import {
  createFieldVariantStyles,
  fieldBaseStyle,
  fieldDisabledVariantStyle,
  fieldSizeRecipeStyle,
} from '../fieldStyle.ts'

export const inputRecipe: Partial<RecipeConfig> = {
  base: fieldBaseStyle,
  variants: {
    variant: createFieldVariantStyles('_focusWithin'),
    size: {
      s: fieldSizeRecipeStyle('s'),
      m: fieldSizeRecipeStyle('m'),
      l: fieldSizeRecipeStyle('l'),
      xl: fieldSizeRecipeStyle('xl'),
    },
    disabled: fieldDisabledVariantStyle,
  },
  defaultVariants: { variant: 'outline', size: 'm' },
  staticCss: ['*'],
}
