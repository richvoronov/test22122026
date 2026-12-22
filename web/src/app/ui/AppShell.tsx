import type { ReactNode } from 'react'

import { ChartLineIcon, ListIcon, PackageIcon, WalletIcon } from 'lucide-react'

import { ThemeToggle } from '#features/setTheme/index.ts'
import { PAGE_SECTION } from '#shared/model/pageSection.ts'

import { styles } from './AppShell.styles.ts'

const LINKS = [
  { section: PAGE_SECTION.Totals, label: 'Главное за период', Icon: WalletIcon },
  { section: PAGE_SECTION.Days, label: 'По дням', Icon: ChartLineIcon },
  { section: PAGE_SECTION.Products, label: 'Товары', Icon: PackageIcon },
  { section: PAGE_SECTION.Journal, label: 'Операции', Icon: ListIcon },
]

export const AppShell = ({ children }: { children: ReactNode }) => (
  <div className={styles.shell}>
    <aside className={styles.rail}>
      <img src="/favicon.svg" alt="Expim" className={styles.logo} />
      <nav aria-label="Разделы экрана" className={styles.nav}>
        {LINKS.map(({ section, label, Icon }) => (
          <a
            key={section}
            href={`#${section}`}
            aria-label={label}
            title={label}
            className={styles.link}
          >
            <Icon size="1.25rem" />
          </a>
        ))}
      </nav>
      <div className={styles.bottom}>
        <ThemeToggle />
      </div>
    </aside>
    {children}
  </div>
)
