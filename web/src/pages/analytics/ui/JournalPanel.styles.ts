import { css } from '#styled-system/css'

export const styles = {
  segments: css({ width: 'auto', bg: 'bg.muted' }),
  scroll: css({ overflowX: 'auto', borderRadius: '2xl', bg: 'bg.panel' }),
  table: css({ fontVariantNumeric: 'tabular-nums', fontSizePx: 15 }),
  row: css({ bg: 'transparent', _last: { '& td': { borderBottomWidth: '0' } } }),
  number: css({ textAlign: 'end', whiteSpace: 'nowrap' }),
  action: css({ width: '1%', px: '1' }),
  date: css({ whiteSpace: 'nowrap' }),
  name: css({ minWidthPx: 180, overflowWrap: 'anywhere' }),
  meta: css({ display: 'block', color: 'fg.muted', fontSizePx: 14 }),
  negative: css({ color: 'tone.negative' }),
  more: css({ mt: '3' }),
  empty: css({ p: '6', color: 'fg.muted' }),
}
