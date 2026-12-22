import type { ComponentProps, ReactNode } from 'react'

import { SegmentGroup as ArkSegmentGroup } from '@ark-ui/react'
import { createStyleContext } from '#styled-system/jsx'
import { segmentGroup } from '#styled-system/recipes'

const { withProvider, withContext } = createStyleContext(segmentGroup)

const Root = withProvider(ArkSegmentGroup.Root, 'root', {
  defaultProps: { orientation: 'horizontal' },
  forwardProps: ['orientation'],
})
const Indicator = withContext(ArkSegmentGroup.Indicator, 'indicator')
const Item = withContext(ArkSegmentGroup.Item, 'item')
const ItemText = withContext(ArkSegmentGroup.ItemText, 'itemText')
const ItemControl = withContext(ArkSegmentGroup.ItemControl, 'itemControl')
const Label = withContext(ArkSegmentGroup.Label, 'label')
const ItemHiddenInput = ArkSegmentGroup.ItemHiddenInput

type RootProps = ComponentProps<typeof Root>

export interface SegmentGroupItemProps<T extends string = string> {
  value: T
  label: ReactNode
  disabled?: boolean
  qa?: string
}

export interface SegmentGroupProps<T extends string = string> extends Omit<
  RootProps,
  'value' | 'onValueChange'
> {
  items: Array<SegmentGroupItemProps<T>>
  value?: T | null
  onValueChange?: (details: { value: T }) => void
}

const SegmentGroupBase = <T extends string = string>({
  items,
  value,
  onValueChange,
  ...rest
}: SegmentGroupProps<T>) => (
  <Root
    value={value ?? null}
    onValueChange={
      onValueChange ? (details) => onValueChange({ value: details.value as T }) : undefined
    }
    {...rest}
  >
    <Indicator />
    {items.map((item) => (
      <Item
        key={item.value}
        value={item.value}
        disabled={item.disabled}
        data-qa={item.qa}
        data-value={item.value}
      >
        <ItemText>{item.label}</ItemText>
        <ItemHiddenInput />
      </Item>
    ))}
  </Root>
)

export const SegmentGroup = Object.assign(SegmentGroupBase, {
  Root,
  Indicator,
  Item,
  ItemText,
  ItemControl,
  Label,
  ItemHiddenInput,
  Context: ArkSegmentGroup.Context,
})
