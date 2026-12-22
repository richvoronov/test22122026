import type { SlotRecipeConfig } from '@pandacss/dev'

export const fieldSlotRecipe: Partial<SlotRecipeConfig> = {
  base: {
    root: { gap: '1.5' },
    label: { color: 'fg.muted', fontWeight: 400 },
    helperText: { color: 'fg.muted' },
    errorText: { color: 'fg.error' },
    requiredIndicator: { color: 'fg.error' },
  },
}
