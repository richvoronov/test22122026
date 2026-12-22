import { css } from '#styled-system/css'

export const styles = {
  formula: css({ color: 'fg.muted' }),
  excluded: css({
    mt: '3',
    p: '3',
    borderRadius: 'xl',
    bg: 'tone.warningBg',
    color: 'tone.warning',
  }),
  total: css({ fontSizePx: 28, fontWeight: '500', lineHeight: '1.2' }),
  list: css({ display: 'grid' }),
  line: css({
    display: 'grid',
    gridTemplateColumns: 'minmax(0, 1fr) auto',
    columnGap: '4',
    py: '2.5',
    borderTopWidth: '1px',
    borderColor: 'border',
  }),
  amount: css({ fontVariantNumeric: 'tabular-nums', whiteSpace: 'nowrap', textAlign: 'end' }),
  meta: css({ gridColumn: '1 / -1', color: 'fg.muted', fontSizePx: 14 }),
}
