import type { ButtonHTMLAttributes } from 'react'

import styles from './Button.module.css'

export const Button = (props: Omit<ButtonHTMLAttributes<HTMLButtonElement>, 'className'>) => (
  <button type="button" {...props} className={styles.root} />
)
