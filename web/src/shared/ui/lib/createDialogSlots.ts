import { Dialog as ArkDialog, ark } from '@ark-ui/react'
import { createStyleContext } from '#styled-system/jsx'

const stopEscapeForLowerLayers = (event: KeyboardEvent) => event.stopImmediatePropagation()

export const createDialogSlots = <R extends Parameters<typeof createStyleContext>[0]>(
  recipe: R,
) => {
  const { withRootProvider, withContext } = createStyleContext(recipe)

  return {
    Root: withRootProvider(ArkDialog.Root, {
      defaultProps: {
        unmountOnExit: true,
        lazyMount: true,
        onEscapeKeyDown: stopEscapeForLowerLayers,
      },
    }),
    Trigger: withContext(ArkDialog.Trigger, 'trigger' as never),
    Backdrop: withContext(ArkDialog.Backdrop, 'backdrop' as never),
    Positioner: withContext(ArkDialog.Positioner, 'positioner' as never),
    Content: withContext(ArkDialog.Content, 'content' as never),
    Title: withContext(ArkDialog.Title, 'title' as never),
    Description: withContext(ArkDialog.Description, 'description' as never),
    CloseTrigger: withContext(ArkDialog.CloseTrigger, 'closeTrigger' as never),
    Header: withContext(ark.div, 'header' as never),
    Body: withContext(ark.div, 'body' as never),
    Footer: withContext(ark.div, 'footer' as never),
    Context: ArkDialog.Context,
  }
}
