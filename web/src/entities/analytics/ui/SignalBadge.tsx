import { Badge } from '#shared/ui/index.ts'
import { css } from '#styled-system/css'

import { SIGNAL_NAME } from '../model/constants.ts'
import type { ProductSignal } from '../model/types.ts'

const styles = {
  loss: css({ bg: 'tone.negativeBg', color: 'tone.negative' }),
  warning: css({ bg: 'tone.warningBg', color: 'tone.warning' }),
}

const isLoss = (signal: ProductSignal) => signal === 'loss' || signal === 'marketplaceLoss'

export const SignalBadge = ({ signal }: { signal: ProductSignal }) => (
  <Badge className={isLoss(signal) ? styles.loss : styles.warning}>{SIGNAL_NAME[signal]}</Badge>
)
