import { reatomComponent } from '@reatom/react'

import { isDemoResource, reportResource } from '#entities/analytics/index.ts'
import { ImportButton, ImportPanel } from '#features/importReport/index.ts'
import { Button } from '#shared/ui/index.ts'

import { styles } from './AnalyticsPage.styles.ts'
import { AttentionPanel } from './AttentionPanel.tsx'
import { DailyChart } from './DailyChart.tsx'
import { Filters } from './Filters.tsx'
import { ProductDetails } from './ProductDetails.tsx'
import { ProductsPanel } from './ProductsPanel.tsx'
import { RevenuePanel } from './RevenuePanel.tsx'
import { Totals } from './Totals.tsx'

export const AnalyticsPage = reatomComponent(() => {
  const report = reportResource.data()
  const error = reportResource.error()
  const isLoading = !reportResource.ready()

  return (
    <main className={styles.page}>
      <header className={styles.header}>
        <div>
          <h1 className={styles.title}>Прибыльность товаров</h1>
          {isDemoResource.data() && (
            <p className={styles.demo}>Демо-данные: товары, продажи и тарифы вымышлены</p>
          )}
        </div>
        <ImportButton />
      </header>
      <Filters />

      {error && (
        <div className={styles.error} role="alert">
          <p>{error.message}</p>
          <Button variant="outline" onClick={() => void reportResource.retry()}>
            Повторить
          </Button>
        </div>
      )}
      {report === undefined && isLoading && <p className={styles.message}>Считаем прибыль…</p>}
      {report === null && (
        <p className={styles.message}>Продаж пока нет. Загрузите отчёт площадки.</p>
      )}
      {report && !error && (
        <div aria-busy={isLoading} className={styles.report}>
          <div className={styles.column}>
            <Totals report={report} />
            {report.products.length === 0 ? (
              <p className={styles.message}>За этот период продаж нет. Выберите другие даты.</p>
            ) : (
              <>
                <DailyChart days={report.days} />
                <ProductsPanel />
              </>
            )}
          </div>
          {report.products.length > 0 && (
            <div className={styles.column}>
              <AttentionPanel products={report.products} />
              <RevenuePanel totals={report.totals} marketplaces={report.marketplaces} />
            </div>
          )}
        </div>
      )}

      <ProductDetails />
      <ImportPanel />
    </main>
  )
}, 'AnalyticsPage')
