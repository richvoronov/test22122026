import { formatDay, formatExactRubles } from '#shared/lib/format.ts'

import type { UsedBatch } from '../model/types.ts'

export const BatchList = ({ batches }: { batches: UsedBatch[] }) => (
  <>
    {batches
      .map(
        ({ quantity, unitCost, date }) =>
          `${Math.abs(quantity)} × ${formatExactRubles(unitCost)} из партии ${formatDay(date)}`,
      )
      .join(', ')}
  </>
)
