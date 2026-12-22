import type { PropertyConfig } from '@pandacss/dev'

import { pxToRem } from './pxToRem.ts'

// DX: в стилях пишем px-число, на выходе rem. transform исполняется Panda на билд-тайме
// при статическом анализе — в отличие от вызова pxToRem() прямо в css({}), который
// анализатор не вычисляет (видит вызов функции, а не значение) и молча выкидывает свойство.
const PX_PROPERTIES: Record<string, [cssProperty: string, className: string]> = {
  widthPx: ['width', 'width-px'],
  heightPx: ['height', 'height-px'],
  minWidthPx: ['minWidth', 'min-width-px'],
  maxWidthPx: ['maxWidth', 'max-width-px'],
  minHeightPx: ['minHeight', 'min-height-px'],
  maxHeightPx: ['maxHeight', 'max-height-px'],
  fontSizePx: ['fontSize', 'font-size-px'],
  lineHeightPx: ['lineHeight', 'line-height-px'],
  gapPx: ['gap', 'gap-px'],
  marginPx: ['margin', 'margin-px'],
  marginTopPx: ['marginTop', 'margin-top-px'],
  marginRightPx: ['marginRight', 'margin-right-px'],
  marginBottomPx: ['marginBottom', 'margin-bottom-px'],
  marginLeftPx: ['marginLeft', 'margin-left-px'],
  marginInlinePx: ['marginInline', 'margin-inline-px'],
  marginBlockPx: ['marginBlock', 'margin-block-px'],
  marginInlineStartPx: ['marginInlineStart', 'margin-inline-start-px'],
  marginInlineEndPx: ['marginInlineEnd', 'margin-inline-end-px'],
  paddingPx: ['padding', 'padding-px'],
  paddingTopPx: ['paddingTop', 'padding-top-px'],
  paddingRightPx: ['paddingRight', 'padding-right-px'],
  paddingBottomPx: ['paddingBottom', 'padding-bottom-px'],
  paddingLeftPx: ['paddingLeft', 'padding-left-px'],
  paddingInlinePx: ['paddingInline', 'padding-inline-px'],
  paddingBlockPx: ['paddingBlock', 'padding-block-px'],
  topPx: ['top', 'top-px'],
  rightPx: ['right', 'right-px'],
  bottomPx: ['bottom', 'bottom-px'],
  leftPx: ['left', 'left-px'],
  insetPx: ['inset', 'inset-px'],
  borderRadiusPx: ['borderRadius', 'border-radius-px'],
  verticalAlignPx: ['verticalAlign', 'vertical-align-px'],
}

type PxTransform = NonNullable<PropertyConfig['transform']>

const makePxUtility = (cssProperty: string, className: string): PropertyConfig => ({
  className,
  // Динамический ключ даёт { [x: string]: string }, что не выводится в узкий
  // NestedCssProperties Panda, поэтому transform кастуется к сигнатуре утилиты.
  transform: ((value: string | number) => ({
    [cssProperty]: pxToRem(value),
  })) as unknown as PxTransform,
})

export const pxUtilities: Record<string, PropertyConfig> = Object.fromEntries(
  Object.entries(PX_PROPERTIES).map(([utility, [cssProperty, className]]) => [
    utility,
    makePxUtility(cssProperty, className),
  ]),
)

// Масштабирует width и height одним px-значением.
export const boxSizePxUtility: PropertyConfig = {
  className: 'box-size-px',
  transform: (value: string | number) => {
    const rem = pxToRem(value)

    return { width: rem, height: rem }
  },
}
