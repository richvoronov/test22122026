import { css } from '#styled-system/css'

export const styles = {
  shell: css({
    display: 'grid',
    gridTemplateColumns: 'auto minmax(0, 1fr)',
    minHeight: '100dvh',
    _phone: { gridTemplateColumns: 'minmax(0, 1fr)', gridTemplateRows: 'auto 1fr' },
  }),
  rail: css({
    position: 'sticky',
    top: '0',
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    gap: '3',
    height: '100dvh',
    px: '3',
    py: '5',
    bg: 'bg.panel',
    borderRightRadius: '2xl',
    zIndex: '1',
    _phone: {
      position: 'static',
      flexDirection: 'row',
      height: 'auto',
      px: '4',
      py: '2',
      borderRadius: '0',
    },
  }),
  logo: css({
    boxSizePx: 36,
    mb: '4',
    _phone: { mb: '0', mr: 'auto', boxSizePx: 28 },
  }),
  nav: css({
    display: 'flex',
    flexDirection: 'column',
    gap: '2',
    _phone: { flexDirection: 'row' },
  }),
  link: css({
    display: 'grid',
    placeItems: 'center',
    boxSizePx: 40,
    borderRadius: 'xl',
    color: 'fg.muted',
    transition: 'background-color 0.15s, color 0.15s',
    _hover: { bg: 'accent.light2', color: 'accent.dark2' },
    _focusVisible: { outline: '2px solid', outlineColor: 'accent.main' },
  }),
  bottom: css({ mt: 'auto', _phone: { mt: '0' } }),
}
