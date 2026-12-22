import { css, cva } from '#styled-system/css'

export const styles = {
  totals: css({
    display: 'grid',
    gridTemplateColumns: 'repeat(5, minmax(0, 1fr))',
    gap: '2',
    _tablet: { gridTemplateColumns: 'repeat(auto-fit, minmax(210px, 1fr))' },
    _phone: { gridTemplateColumns: 'repeat(2, minmax(0, 1fr))' },
  }),
  total: css({
    display: 'grid',
    alignContent: 'start',
    gap: '0.5',
    p: '4',
    borderRadius: '2xl',
    bg: 'bg.panel',
    textAlign: 'start',
    cursor: 'pointer',
    transition: 'box-shadow 0.15s',
    _hover: { boxShadow: 'cardRaised2' },
    _phone: { p: '3', _first: { gridColumn: '1 / -1' } },
  }),
  label: css({
    display: 'flex',
    alignItems: 'center',
    gap: '2',
    mb: '1',
    color: 'fg.muted',
    _phone: { gap: '1.5', fontSizePx: 14 },
  }),
  value: css({
    fontSizePx: 24,
    fontWeight: '500',
    lineHeight: '1.25',
    whiteSpace: 'nowrap',
    _phone: { fontSizePx: 20 },
  }),
  detail: css({ color: 'fg.muted', fontSizePx: 14 }),
  formula: css({
    width: 'fit-content',
    mt: '3',
    px: '3',
    py: '1.5',
    borderWidth: '1px',
    borderColor: 'border',
    borderRadius: 'lg',
    fontSizePx: 14,
  }),
  note: css({ mt: '2', px: '1', color: 'fg.muted', fontSizePx: 14 }),
}

export const icon = cva({
  base: {
    display: 'grid',
    placeItems: 'center',
    flexShrink: '0',
    boxSizePx: 32,
    borderRadius: 'lg',
  },
  variants: {
    tone: {
      accent: { bg: 'accent.light2', color: 'accent.dark2' },
      positive: { bg: 'tone.positiveBg', color: 'tone.positive' },
      neutral: { bg: 'bg.muted', color: 'fg.muted' },
      warning: { bg: 'tone.warningBg', color: 'tone.warning' },
    },
  },
})

export const change = cva({
  base: { fontSizePx: 14 },
  variants: {
    tone: {
      better: { color: 'tone.positive' },
      worse: { color: 'tone.negative' },
      same: { color: 'fg.muted' },
    },
  },
})
