import { forwardRef } from 'react'
import type { CSSProperties, ComponentProps, ReactNode } from 'react'

import { Portal } from '@ark-ui/react'
import { drawer } from '#styled-system/recipes'

import { createDialogSlots } from '../lib/createDialogSlots.ts'

const {
  Root,
  Trigger,
  Backdrop,
  Positioner,
  Content,
  Title,
  Description,
  CloseTrigger,
  Header,
  Body,
  Footer,
  Context,
} = createDialogSlots(drawer)

type RootProps = ComponentProps<typeof Root>
type OpenChangeDetails = Parameters<NonNullable<RootProps['onOpenChange']>>[0]

export interface DrawerProps extends Omit<RootProps, 'children' | 'onOpenChange'> {
  onOpenChange?: (open: boolean, details: OpenChangeDetails) => void
  title?: ReactNode
  actions?: ReactNode
  description?: ReactNode
  minPxSize?: number
  maxPxSize?: number
  children?: ReactNode
  contentProps?: ComponentProps<typeof Content>
}

const DrawerBase = forwardRef<HTMLDivElement, DrawerProps>(function Drawer(props, ref) {
  const {
    onOpenChange,
    title,
    actions,
    description,
    minPxSize,
    maxPxSize,
    children,
    contentProps,
    ...rest
  } = props

  const style = {
    ...contentProps?.style,
    ...(minPxSize !== undefined && { '--sv-drawer-min-width-px': minPxSize }),
    ...(maxPxSize !== undefined && { '--sv-drawer-max-width-px': maxPxSize }),
  } as CSSProperties

  const hasHeader = title !== undefined || actions !== undefined
  const hasDescription = description !== undefined

  return (
    <Root
      onOpenChange={onOpenChange ? (details) => onOpenChange(details.open, details) : undefined}
      {...rest}
    >
      <Portal>
        <Backdrop />
        <Positioner>
          <Content ref={ref} {...contentProps} style={style}>
            {hasHeader && (
              <Header>
                {title}
                {actions}
              </Header>
            )}
            {hasDescription && <Description>{description}</Description>}
            <Body>{children}</Body>
          </Content>
        </Positioner>
      </Portal>
    </Root>
  )
})

export const Drawer = Object.assign(DrawerBase, {
  Root,
  Trigger,
  Backdrop,
  Positioner,
  Content,
  Title,
  Description,
  CloseTrigger,
  Header,
  Body,
  Footer,
  Context,
})
