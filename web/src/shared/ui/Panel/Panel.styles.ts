import { css } from '#styled-system/css'

export const styles = {
  root: css({
    minWidth: '0',
    scrollMarginTop: '3',
    p: '4',
    bg: 'bg.pane',
    borderRadius: '3xl',
    _phone: { p: '3', borderRadius: '2xl' },
  }),
  header: css({
    display: 'flex',
    flexWrap: 'wrap',
    alignItems: 'center',
    gap: '2',
    minHeightPx: 36,
    px: '1',
    mb: '3',
  }),
  title: css({ fontSizePx: 17, fontWeight: '500' }),
  count: css({ borderRadius: 'full', bg: 'bg.muted', color: 'fg.muted', px: '2' }),
  actions: css({
    display: 'flex',
    flexWrap: 'wrap',
    alignItems: 'center',
    gap: '2',
    ml: 'auto',
    _phone: { ml: '0', width: '100%' },
  }),
}
