import type { ReactNode } from 'react'

import { XIcon } from 'lucide-react'

import { css } from '#styled-system/css'

import { Drawer } from './Drawer/Drawer.tsx'
import { IconButton } from './IconButton.tsx'

const styles = {
  heading: css({ minWidth: '0' }),
  title: css({ fontSizePx: 20, fontWeight: '500', lineHeight: '1.25' }),
  subtitle: css({ color: 'fg.muted' }),
  body: css({ display: 'grid', alignContent: 'start', gap: '6', pt: '2' }),
}

type SidePanelProps = {
  isOpen: boolean
  title: string
  subtitle?: string
  onClose: () => void
  children: ReactNode
}

export const SidePanel = ({ isOpen, title, subtitle, onClose, children }: SidePanelProps) => (
  <Drawer
    open={isOpen}
    onOpenChange={(open) => !open && onClose()}
    placement="end"
    minPxSize={0}
    maxPxSize={560}
    title={
      <div className={styles.heading}>
        <Drawer.Title className={styles.title}>{title}</Drawer.Title>
        {subtitle && <p className={styles.subtitle}>{subtitle}</p>}
      </div>
    }
    actions={
      <IconButton
        label="Закрыть"
        icon={<XIcon size="1.25rem" />}
        variant="ghost"
        onClick={onClose}
      />
    }
  >
    <div className={styles.body}>{children}</div>
  </Drawer>
)
