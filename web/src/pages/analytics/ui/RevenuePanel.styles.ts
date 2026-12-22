import { css } from '#styled-system/css'

export const styles = {
  gauge: css({ position: 'relative', display: 'grid', justifyItems: 'center', mb: '3' }),
  center: css({ position: 'absolute', bottom: '0', textAlign: 'center' }),
  margin: css({ fontSizePx: 28, fontWeight: '500', lineHeight: '1.2' }),
  caption: css({ maxWidthPx: 150, color: 'fg.muted', fontSizePx: 14, lineHeight: '1.25' }),
  card: css({ px: '4', py: '2', borderRadius: '2xl', bg: 'bg.panel' }),
  table: css({
    width: '100%',
    fontVariantNumeric: 'tabular-nums',
    '& th, & td': { py: '1.5', fontWeight: '400', textAlign: 'end', whiteSpace: 'nowrap' },
    '& th:first-child': { textAlign: 'start', whiteSpace: 'normal' },
    '& thead': { color: 'fg.muted', fontSizePx: 14 },
    '& td + td, & th + th': { pl: '3' },
  }),
  part: css({ display: 'flex', alignItems: 'center', gap: '2' }),
  dot: css({ flexShrink: '0', boxSizePx: 8, borderRadius: 'full' }),
}
