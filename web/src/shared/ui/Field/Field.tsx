import type { ComponentProps } from 'react'

import { Field as ArkField } from '@ark-ui/react'
import { createStyleContext } from '#styled-system/jsx'
import { field } from '#styled-system/recipes'

const { withProvider, withContext } = createStyleContext(field)

const FieldRoot = withProvider(ArkField.Root, 'root')

export type FieldRootProps = ComponentProps<typeof FieldRoot>

export const Field = {
  Root: FieldRoot,
  RootProvider: withProvider(ArkField.RootProvider, 'root'),
  Label: withContext(ArkField.Label, 'label'),
  Input: ArkField.Input,
  Textarea: ArkField.Textarea,
  RequiredIndicator: withContext(ArkField.RequiredIndicator, 'requiredIndicator'),
  HelperText: withContext(ArkField.HelperText, 'helperText'),
  ErrorText: withContext(ArkField.ErrorText, 'errorText'),
  Context: ArkField.Context,
}
