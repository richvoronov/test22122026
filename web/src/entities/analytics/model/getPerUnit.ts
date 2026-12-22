import type { Pnl } from './types.ts'

export const getPerUnit = (
  amount: number | null,
  { soldUnits, returnedUnits }: Pnl,
): number | null => {
  const units = soldUnits - returnedUnits
  return amount === null || units <= 0 ? null : amount / units
}
