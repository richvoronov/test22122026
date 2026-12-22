import { css, cx } from '#styled-system/css'
import { input } from '#styled-system/recipes'

export const styles = {
  form: css({ display: 'grid', gap: '4' }),
  segments: css({ width: 'auto', justifySelf: 'start', bg: 'bg.muted' }),
  fields: css({
    display: 'grid',
    gridTemplateColumns: 'repeat(2, minmax(0, 1fr))',
    gap: '4',
    _phone: { gridTemplateColumns: 'minmax(0, 1fr)' },
  }),
  label: css({ display: 'grid', gap: '1.5', color: 'fg.muted', fontSizePx: 14 }),
  select: cx(input({ size: 'm' }), css({ width: '100%', cursor: 'pointer' })),
  hint: css({ color: 'fg.muted', fontSizePx: 14 }),
  submit: css({ justifySelf: 'start' }),
  warning: css({
    p: '3',
    borderRadius: 'xl',
    bg: 'tone.warningBg',
    color: 'tone.warning',
  }),
}
