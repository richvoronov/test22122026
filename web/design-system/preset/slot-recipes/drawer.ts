import type { SlotRecipeConfig } from '@pandacss/dev'

export const drawerSlotRecipe: Partial<SlotRecipeConfig> = {
  base: {
    backdrop: {
      bg: 'blackAlpha.200',
      backdropFilter: 'var(--sv-blur-main)',
    },
    positioner: {
      p: '5',
    },
    content: {
      borderRadius: '4xl',
      bg: 'bg',
      borderWidth: '1px',
      borderColor: 'border',
      p: '5',
      boxShadow: 'common800',
      maxW: '100%',
      minW: 'calc(var(--sv-drawer-min-width-px, 800) / 16 * 1rem)',
      w: 'calc(var(--sv-drawer-max-width-px, 800) / 16 * 1rem)',
    },
    header: {
      px: '0',
      pt: '0',
      pb: '2',
      justifyContent: 'space-between',
    },
    body: {
      px: '0',
      py: '0',
    },
    footer: {
      px: '0',
      pt: '2',
      pb: '0',
    },
    description: {
      color: 'inherit',
    },
  },
  variants: {
    size: {
      auto: {},
    },
  },
  defaultVariants: {
    size: 'auto',
    placement: 'start',
  },
  staticCss: ['*'],
}
