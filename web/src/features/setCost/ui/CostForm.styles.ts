import { css } from '#styled-system/css'

export const styles = {
  root: css({ display: 'grid', gap: '3' }),
  title: css({ fontWeight: '500' }),
  hint: css({ color: 'fg.muted', fontSizePx: 14 }),
  form: css({ display: 'flex', flexWrap: 'wrap', alignItems: 'flex-end', gap: '3' }),
  field: css({ widthPx: 160 }),
  costs: css({
    display: 'grid',
    gridTemplateColumns: 'auto 1fr',
    columnGap: '4',
    rowGap: '1',
    fontVariantNumeric: 'tabular-nums',
  }),
  date: css({ color: 'fg.muted' }),
}
