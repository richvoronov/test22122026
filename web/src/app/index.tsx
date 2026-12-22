import '@fontsource-variable/golos-text'
import { urlAtom } from '@reatom/core'
import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'

import { AnalyticsPage } from '#pages/analytics/index.ts'

import './styles.css'
import { AppShell } from './ui/AppShell.tsx'

urlAtom.catchLinks.set(false)

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <AppShell>
      <AnalyticsPage />
    </AppShell>
  </StrictMode>,
)
