const BROWSER_DEFAULT_FONT_SIZE = 16

export const pxToRem = (value: string | number): string => {
  if (typeof value === 'number') {
    return `${value / BROWSER_DEFAULT_FONT_SIZE}rem`
  }

  const trimmed = value.trim()
  const match = /^(-?\d*\.?\d+)(px)?$/.exec(trimmed)

  if (!match) {
    return trimmed
  }

  return `${Number(match[1]) / BROWSER_DEFAULT_FONT_SIZE}rem`
}
