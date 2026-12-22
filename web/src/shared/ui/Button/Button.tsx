import { forwardRef } from 'react'
import type { ButtonHTMLAttributes, MouseEvent, ReactNode } from 'react'

import { ark } from '@ark-ui/react'
import { css, cx } from '#styled-system/css'
import { styled } from '#styled-system/jsx'
import { button } from '#styled-system/recipes'

import { Spinner } from '../Spinner/Spinner.tsx'

export type ButtonVariant =
  'solid' | 'subtle' | 'surface' | 'outline' | 'ghost' | 'plain' | 'raised'
export type ButtonColorPalette = 'gray' | 'accent' | 'red'
export type ButtonSize = 'xs' | 's' | 'm' | 'l'

export type ButtonProps = Omit<ButtonHTMLAttributes<HTMLButtonElement>, 'color'> & {
  variant?: ButtonVariant
  colorPalette?: ButtonColorPalette
  size?: ButtonSize
  selected?: boolean
  width?: 'max'
  justify?: 'start'
  startIcon?: ReactNode
  endIcon?: ReactNode
  prefix?: ReactNode
  postfix?: ReactNode
  loading?: boolean
  loadingText?: ReactNode
  qa?: string
}

const BaseButton = styled(ark.button, button)

const contentClassName = css({
  display: 'inline-flex',
  alignItems: 'center',
  justifyContent: 'center',
  minWidth: 0,
  gap: '2',
})

const labelClassName = css({
  overflow: 'hidden',
  textOverflow: 'ellipsis',
  whiteSpace: 'nowrap',
  minWidth: 0,
})

const slotClassName = css({ display: 'inline-flex', alignItems: 'center' })
const hiddenContentClassName = css({ visibility: 'hidden' })
const stableLoadingLayoutClassName = css({
  display: 'inline-grid',
  gridTemplateColumns: 'minmax(0, max-content)',
  minWidth: 0,
  '& > span': { gridArea: '1 / 1' },
})
const inactiveSpinnerClassName = css({ animationPlayState: 'paused' })

const spinnerWrapperClassName = css({
  position: 'absolute',
  top: '50%',
  left: '50%',
  transform: 'translate(-50%, -50%)',
  display: 'inline-flex',
})

export const Button = forwardRef<HTMLButtonElement, ButtonProps>(function ButtonComponent(
  {
    variant,
    colorPalette,
    size = 'm',
    width,
    justify,
    selected,
    startIcon,
    endIcon,
    prefix,
    postfix,
    loading,
    loadingText,
    disabled,
    qa,
    className,
    children,
    type = 'button',
    onClick,
    ...rest
  },
  ref,
) {
  const hasChildren = children !== undefined && children !== null
  const hasLoadingText = loadingText !== undefined
  const normalContent = (
    <>
      {prefix && <span className={slotClassName}>{prefix}</span>}
      {startIcon && <span className={slotClassName}>{startIcon}</span>}
      {hasChildren && <span className={labelClassName}>{children}</span>}
      {postfix && <span className={slotClassName}>{postfix}</span>}
      {endIcon && <span className={slotClassName}>{endIcon}</span>}
    </>
  )

  const handleClick = (event: MouseEvent<HTMLButtonElement>) => {
    if (loading) {
      event.preventDefault()

      return
    }

    onClick?.(event)
  }

  return (
    <BaseButton
      ref={ref}
      type={type}
      disabled={disabled}
      aria-disabled={loading || undefined}
      data-loading={loading ? '' : undefined}
      data-qa={qa}
      variant={variant}
      colorPalette={colorPalette}
      size={size}
      width={width}
      justify={justify}
      selected={selected}
      onlyIcon={!hasChildren}
      className={className}
      onClick={handleClick}
      {...rest}
    >
      {loading && !hasLoadingText && (
        <span className={spinnerWrapperClassName} aria-hidden>
          <Spinner size="inherit" />
        </span>
      )}
      {hasLoadingText ? (
        <span className={stableLoadingLayoutClassName}>
          <span
            className={cx(contentClassName, loading && hiddenContentClassName)}
            aria-hidden={loading || undefined}
          >
            {normalContent}
          </span>
          <span
            className={cx(contentClassName, !loading && hiddenContentClassName)}
            aria-hidden={!loading || undefined}
          >
            <span className={slotClassName} aria-hidden>
              <Spinner size="inherit" className={loading ? undefined : inactiveSpinnerClassName} />
            </span>
            <span className={labelClassName}>{loadingText}</span>
          </span>
        </span>
      ) : (
        <span className={cx(contentClassName, loading && hiddenContentClassName)}>
          {normalContent}
        </span>
      )}
    </BaseButton>
  )
})
