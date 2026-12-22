import { forwardRef } from 'react'
import type { CSSProperties, HTMLAttributes } from 'react'

import { ark } from '@ark-ui/react'
import { createStyleContext } from '#styled-system/jsx'
import { card } from '#styled-system/recipes'

const { withProvider, withContext } = createStyleContext(card)

const Root = withProvider(ark.div, 'root')
const Header = withContext(ark.div, 'header')
const Body = withContext(ark.div, 'body')
const Footer = withContext(ark.div, 'footer')
const Title = withContext(ark.h3, 'title')
const Description = withContext(ark.div, 'description')

export type CardSize = 's' | 'm' | 'l'
export type CardView = 'outlined' | 'filled' | 'raised'

export type CardProps = HTMLAttributes<HTMLDivElement> & {
  size?: CardSize
  view?: CardView
  type?: 'selection'
  resetPadding?: boolean
  selectable?: boolean
  maxWidth?: string | number
  width?: string
  maxHeight?: string | number
  overflow?: CSSProperties['overflow']
}

const CardRoot = forwardRef<HTMLDivElement, CardProps>(function CardComponent(
  {
    size = 'm',
    view,
    type,
    resetPadding,
    selectable,
    maxWidth,
    width,
    maxHeight,
    overflow,
    style,
    className,
    ...rest
  },
  ref,
) {
  const resolvedMaxWidth: CSSProperties['maxWidth'] =
    typeof maxWidth === 'number' ? `${maxWidth}px` : maxWidth
  const resolvedMaxHeight: CSSProperties['maxHeight'] =
    typeof maxHeight === 'number' ? `${maxHeight}px` : maxHeight

  return (
    <Root
      ref={ref}
      size={size}
      view={view}
      resetPadding={resetPadding}
      selectable={selectable || type === 'selection'}
      className={className}
      style={{
        ...style,
        width,
        maxWidth: resolvedMaxWidth,
        maxHeight: resolvedMaxHeight,
        overflow,
      }}
      {...rest}
    />
  )
})

export const Card = Object.assign(CardRoot, {
  Root,
  Header,
  Body,
  Footer,
  Title,
  Description,
})
