export const parseRubles = (text: string): number | null => {
  const normalized = text.replaceAll(/\s/g, '').replace(',', '.')
  return /^\d+(\.\d{1,2})?$/.test(normalized) ? Math.round(Number(normalized) * 100) : null
}
