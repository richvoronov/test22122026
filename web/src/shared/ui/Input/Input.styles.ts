import { css } from '#styled-system/css'

export const inputStyles = {
  box: css({
    display: 'flex',
    alignItems: 'center',
    gap: '2',
  }),
  affix: css({
    display: 'inline-flex',
    alignItems: 'center',
    flexShrink: '0',
  }),
  control: css({
    flex: '1',
    minW: '0',
    height: '100%',
    border: 'none',
    outline: 'none',
    bg: 'transparent',
    color: 'inherit',
    cursor: 'inherit',
    fontSize: 'inherit',
    _placeholder: { color: 'fg.subtle' },
  }),
}
