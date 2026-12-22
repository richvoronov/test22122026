import { css } from '#styled-system/css'

export const CHART_HEIGHT = 280

export const styles = {
  card: css({ p: '4', borderRadius: '2xl', bg: 'bg.panel' }),
  legend: css({ display: 'flex', gap: '4', color: 'fg.muted', fontSizePx: 14 }),
  legendItem: css({ display: 'flex', alignItems: 'center', gap: '2' }),
  key: css({ widthPx: 14, height: '2px', borderRadius: 'full' }),
  plot: css({ position: 'relative', heightPx: 280 }),
  svg: css({ display: 'block', touchAction: 'pan-y', borderRadius: 'md' }),
  axisLabel: css({ fill: 'fg.muted', fontSizePx: 12, fontVariantNumeric: 'tabular-nums' }),
  tooltip: css({
    position: 'absolute',
    top: '2',
    px: '3',
    py: '2',
    borderWidth: '1px',
    borderColor: 'border',
    borderRadius: 'xl',
    bg: 'bg.panel',
    boxShadow: 'cardRaised2',
    fontSizePx: 14,
    whiteSpace: 'nowrap',
    pointerEvents: 'none',
    transform: 'translateX(12px)',
    '&[data-side=left]': { transform: 'translateX(calc(-100% - 12px))' },
  }),
  tooltipDate: css({ color: 'fg.muted' }),
  tooltipName: css({ color: 'fg.muted' }),
  details: css({
    mt: '3',
    color: 'fg.muted',
    '& summary': { width: 'fit-content', cursor: 'pointer' },
  }),
  scroll: css({ maxHeightPx: 260, overflow: 'auto', mt: '2' }),
}
