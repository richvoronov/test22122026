import { useId, type ReactNode } from 'react'

import { Badge } from '../Badge/Badge.tsx'
import { styles } from './Panel.styles.ts'

type PanelProps = {
  id?: string
  title: string
  count?: number
  actions?: ReactNode
  children: ReactNode
}

export const Panel = ({ id, title, count, actions, children }: PanelProps) => {
  const titleId = useId()
  return (
    <section id={id} className={styles.root} aria-labelledby={titleId}>
      <header className={styles.header}>
        <h2 id={titleId} className={styles.title}>
          {title}
        </h2>
        {count !== undefined && (
          <Badge variant="subtle" className={styles.count}>
            {count}
          </Badge>
        )}
        {actions && <div className={styles.actions}>{actions}</div>}
      </header>
      {children}
    </section>
  )
}
