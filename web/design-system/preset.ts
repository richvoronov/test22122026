import { definePreset } from '@pandacss/dev'

import { colors } from './preset/colors.ts'
import { keyframes } from './preset/keyframes.ts'
import { flexPattern } from './preset/patterns/flex.ts'
import { gridPattern } from './preset/patterns/grid.ts'
import { gridItemPattern } from './preset/patterns/gridItem.ts'
import { boxSizePxUtility, pxUtilities } from './preset/pxUtilities.ts'
import { badgeRecipe } from './preset/recipes/badge.ts'
import { buttonRecipe } from './preset/recipes/button.ts'
import { inputRecipe } from './preset/recipes/input.ts'
import { cardSlotRecipe } from './preset/slot-recipes/card.ts'
import { drawerSlotRecipe } from './preset/slot-recipes/drawer.ts'
import { fieldSlotRecipe } from './preset/slot-recipes/field.ts'
import { segmentGroupSlotRecipe } from './preset/slot-recipes/segmentGroup.ts'
import { tableSlotRecipe } from './preset/slot-recipes/table.ts'

const FONT = "'Golos Text Variable', 'Helvetica Neue', Arial, sans-serif"

export const expimPreset = definePreset({
  name: 'expim',
  presets: ['@chakra-ui/panda-preset'],
  globalVars: { '--sv-blur-main': 'blur(2px)', '--sv-transition-200': '0.2s' },
  conditions: {
    extend: {
      phone: '@media (max-width: 640px)',
      tablet: '@media (max-width: 1180px)',
    },
  },
  utilities: { extend: { boxSizePx: boxSizePxUtility, ...pxUtilities } },
  patterns: { extend: { flex: flexPattern, grid: gridPattern, gridItem: gridItemPattern } },
  theme: {
    extend: {
      keyframes,
      tokens: {
        colors: { white: { main: { value: '#ffffff' } } },
        fonts: { body: { value: FONT }, heading: { value: FONT } },
        shadows: {
          cardRaised1: { value: '0 1px 3px rgba(24, 28, 50, 0.06)' },
          cardRaised2: { value: '0 6px 20px rgba(24, 28, 50, 0.10)' },
          common800: { value: '0 18px 88px -4px rgba(24, 39, 75, 0.24)' },
        },
      },
      semanticTokens: { colors },
      recipes: { badge: badgeRecipe, button: buttonRecipe, input: inputRecipe },
      slotRecipes: {
        card: cardSlotRecipe,
        drawer: drawerSlotRecipe,
        field: fieldSlotRecipe,
        segmentGroup: segmentGroupSlotRecipe,
        table: tableSlotRecipe,
      },
    },
  },
})
