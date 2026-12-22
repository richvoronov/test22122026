import type { ReactNode } from 'react'

import { css } from '#styled-system/css'

import { Button, type ButtonProps } from './Button/Button.tsx'

const square = css({ boxSizePx: 40, minHeight: '0', px: '0', borderRadius: 'xl' })

type IconButtonProps = Omit<ButtonProps, 'children' | 'startIcon' | 'className'> & {
  label: string
  icon: ReactNode
}

export const IconButton = ({ label, icon, ...props }: IconButtonProps) => (
  <Button {...props} aria-label={label} title={label} startIcon={icon} className={square} />
)
