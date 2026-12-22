import { css } from '#styled-system/css'

export const styles = {
  root: css({ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: '2' }),
  segments: css({ width: 'auto', bg: 'bg.muted', _phone: { width: '100%' } }),
  range: css({
    display: 'flex',
    alignItems: 'center',
    gap: '1.5',
    fontVariantNumeric: 'tabular-nums',
  }),
  date: css({ widthPx: 146 }),
}
