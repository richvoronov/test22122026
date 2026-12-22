import { css, cva } from '#styled-system/css'

export const styles = {
  totals: css({
    display: 'grid',
    gridTemplateColumns: '1.25fr 1fr 1.25fr 1fr',
    gap: '2',
    _tablet: { gridTemplateColumns: '1fr 1fr' },
    _phone: { gridTemplateColumns: 'repeat(2, minmax(0, 1fr))' },
  }),
  total: css({
    display: 'flex',
    gap: '3',
    p: '4',
    borderRadius: '2xl',
    bg: 'bg.panel',
    _phone: { flexDirection: 'column', gap: '2', p: '3' },
  }),
  value: css({
    display: 'block',
    fontSizePx: 24,
    fontWeight: '500',
    lineHeight: '1.25',
    whiteSpace: 'nowrap',
    _phone: { fontSizePx: 20 },
  }),
  label: css({ color: 'fg.muted' }),
  note: css({ mt: '3', px: '1', color: 'fg.muted', fontSizePx: 14 }),
}

export const icon = cva({
  base: {
    display: 'grid',
    placeItems: 'center',
    flexShrink: '0',
    boxSizePx: 40,
    borderRadius: 'xl',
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
