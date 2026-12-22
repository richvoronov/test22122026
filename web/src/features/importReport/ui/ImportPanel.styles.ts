import { css } from '#styled-system/css'

export const styles = {
  form: css({ display: 'grid', justifyItems: 'start', gap: '4' }),
  file: css({
    width: '100%',
    p: '4',
    borderWidth: '1px',
    borderStyle: 'dashed',
    borderColor: 'chart.axis',
    borderRadius: 'xl',
    '&::file-selector-button': {
      mr: '3',
      px: '3',
      py: '1',
      borderRadius: 'lg',
      bg: 'bg.muted',
      cursor: 'pointer',
    },
  }),
  hint: css({ color: 'fg.muted', fontSizePx: 14 }),
  link: css({ color: 'accent.second', textDecoration: 'underline' }),
  title: css({ fontWeight: '500', mb: '1' }),
  rejected: css({ mt: '2', color: 'tone.negative' }),
  errors: css({ maxHeightPx: 240, overflow: 'auto', mt: '2', overflowWrap: 'anywhere' }),
  record: css({
    display: 'grid',
    py: '2',
    borderBottomWidth: '1px',
    borderColor: 'border',
    overflowWrap: 'anywhere',
  }),
}
