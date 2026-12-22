import { SIGNAL_NAME, type ProductSignal } from '#entities/analytics/index.ts'

import styles from './SignalBadge.module.css'

const isLoss = (signal: ProductSignal) => signal === 'loss' || signal === 'marketplaceLoss'

export const SignalBadge = ({ signal }: { signal: ProductSignal }) => (
  <span className={isLoss(signal) ? styles.loss : styles.warning}>{SIGNAL_NAME[signal]}</span>
)
