import { css } from '#styled-system/css'

export const styles = {
  signals: css({ display: 'grid', gap: '2' }),
  signal: css({
    display: 'grid',
    justifyItems: 'start',
    gap: '1.5',
    p: '4',
    borderRadius: '2xl',
    bg: 'bg.subtle',
  }),
  title: css({ fontWeight: '500' }),
  hint: css({ color: 'fg.muted', fontSizePx: 14 }),
  table: css({
    width: '100%',
    mt: '2',
    fontVariantNumeric: 'tabular-nums',
    '& th, & td': {
      py: '2',
      borderBottomWidth: '1px',
      borderColor: 'border',
      fontWeight: '400',
      textAlign: 'end',
    },
    '& tbody th, & thead th:first-child': { textAlign: 'start' },
    '& thead': { color: 'fg.muted' },
  }),
  profit: css({ '& th, & td': { fontWeight: '600!' } }),
  negative: css({ color: 'tone.negative' }),
}
