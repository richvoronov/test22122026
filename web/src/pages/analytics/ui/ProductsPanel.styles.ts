import { css } from '#styled-system/css'

export const styles = {
  search: css({ widthPx: 240, _phone: { width: '100%' } }),
  segments: css({ width: 'auto', bg: 'bg.muted' }),
  scroll: css({ overflowX: 'auto', borderRadius: '2xl', bg: 'bg.panel' }),
  table: css({ fontVariantNumeric: 'tabular-nums', fontSizePx: 15 }),
  row: css({
    cursor: 'pointer',
    bg: 'transparent',
    _hover: { bg: 'bg.subtle' },
    _last: { '& td': { borderBottomWidth: '0' } },
  }),
  headerNumber: css({ textAlign: 'end', whiteSpace: 'nowrap' }),
  sort: css({
    display: 'inline-flex',
    alignItems: 'center',
    gap: '1',
    cursor: 'pointer',
    color: 'fg.muted',
    _hover: { color: 'fg' },
  }),
  number: css({ textAlign: 'end', whiteSpace: 'nowrap' }),
  negative: css({ color: 'tone.negative' }),
  product: css({ minWidthPx: 240, _phone: { minWidthPx: 190 } }),
  name: css({
    maxWidthPx: 420,
    overflowWrap: 'anywhere',
    fontWeight: '500',
    textAlign: 'start',
    cursor: 'pointer',
  }),
  meta: css({
    display: 'flex',
    flexWrap: 'wrap',
    alignItems: 'center',
    gap: '1.5',
    mt: '0.5',
    color: 'fg.muted',
    fontSizePx: 14,
  }),
  empty: css({ p: '6', color: 'fg.muted' }),
}
