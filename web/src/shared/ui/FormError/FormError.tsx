import { css } from '#styled-system/css'

const root = css({ color: 'fg.error' })

export const FormError = ({ message }: { message: string }) => (
  <p className={root} role="alert">
    {message}
  </p>
)
