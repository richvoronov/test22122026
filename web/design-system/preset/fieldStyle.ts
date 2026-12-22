import type { SystemStyleObject } from '@pandacss/dev'

import { pxToRem } from './pxToRem.ts'

type FieldFocusCondition = '_focusWithin' | '_focusVisible'

type FieldVariant = 'outline' | 'subtle' | 'flushed' | 'clear'

export const fieldBaseStyle: SystemStyleObject = {
  bg: 'bg.panel',
  color: 'fg',
  borderRadius: 'xl',
  cursor: 'text',
  _placeholder: { color: 'fg.subtle' },
  _disabled: { cursor: 'not-allowed' },
}

const onFocus = (
  focusCondition: FieldFocusCondition,
  style: SystemStyleObject,
): SystemStyleObject =>
  focusCondition === '_focusWithin' ? { _focusWithin: style } : { _focusVisible: style }

export const createFieldVariantStyles = (
  focusCondition: FieldFocusCondition,
): Record<FieldVariant, SystemStyleObject> => ({
  outline: {
    bg: 'bg.panel',
    borderWidth: pxToRem(1),
    borderColor: 'border.field',
    ...onFocus(focusCondition, { borderColor: 'border.emphasized' }),
    _invalid: {
      borderColor: 'border.error',
      ...onFocus(focusCondition, { borderColor: 'border.error' }),
    },
  },
  subtle: {
    bg: 'bg.subtle',
    borderWidth: pxToRem(1),
    borderColor: 'transparent',
    ...onFocus(focusCondition, { borderColor: 'border.emphasized' }),
    _invalid: {
      borderColor: 'border.error',
      ...onFocus(focusCondition, { borderColor: 'border.error' }),
    },
  },
  flushed: {
    bg: 'transparent',
    borderWidth: '0',
    borderBottomWidth: pxToRem(1),
    borderBottomColor: 'border',
    borderRadius: '0',
    ...onFocus(focusCondition, { borderBottomColor: 'border.emphasized' }),
    _invalid: {
      borderBottomColor: 'border.error',
      ...onFocus(focusCondition, { borderBottomColor: 'border.error' }),
    },
  },
  clear: {
    bg: 'transparent',
    borderWidth: '0',
    borderRadius: '0!',
  },
})

export const fieldIconSizeStyle = {
  s: 14,
  m: 16,
  l: 20,
  xl: 20,
}

export const fieldSizeStyle = {
  s: { height: pxToRem(27), paddingX: '{spacing.2}' },
  m: { height: pxToRem(32), paddingX: pxToRem(9), textStyle: 'sm' },
  l: { height: pxToRem(40), paddingX: '{spacing.3}', borderRadius: pxToRem(12) },
  xl: { height: pxToRem(44), paddingX: '{spacing.3}', borderRadius: '2xl' },
}

type FieldSize = keyof typeof fieldSizeStyle

export const fieldSizePassthroughStyle = (size: FieldSize): SystemStyleObject => {
  const field = fieldSizeStyle[size]

  return {
    ...('textStyle' in field ? { textStyle: field.textStyle } : {}),
    ...('borderRadius' in field ? { borderRadius: field.borderRadius } : {}),
  }
}

export const fieldSizeRecipeStyle = (size: FieldSize): SystemStyleObject => {
  const field = fieldSizeStyle[size]

  return {
    h: field.height,
    px: field.paddingX,
    '--field-icon-size': pxToRem(fieldIconSizeStyle[size]),
    ...fieldSizePassthroughStyle(size),
  }
}

export const fieldDisabledVariantStyle: Record<string, SystemStyleObject> = {
  true: { bg: 'bg.muted', cursor: 'not-allowed' },
}
