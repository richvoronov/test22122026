import { css } from '#styled-system/css'

export const styles = {
  list: css({ display: 'grid', gridTemplateColumns: 'minmax(0, 1fr)', gap: '2' }),
  card: css({
    display: 'grid',
    gridTemplateColumns: 'minmax(0, 1fr)',
    overflowWrap: 'anywhere',
    gap: '1.5',
    width: '100%',
    p: '3.5',
    borderRadius: '2xl',
    bg: 'bg.panel',
    textAlign: 'start',
    cursor: 'pointer',
    transition: 'box-shadow 0.15s',
    _hover: { boxShadow: 'cardRaised2' },
  }),
  name: css({ fontWeight: '500' }),
  badges: css({ display: 'flex', flexWrap: 'wrap', gap: '1' }),
  reason: css({ color: 'fg.muted', fontSizePx: 14 }),
  losses: css({ px: '1', mb: '3', color: 'fg.muted', fontSizePx: 14 }),
  empty: css({ p: '4', borderRadius: '2xl', bg: 'bg.panel', color: 'fg.muted' }),
}
