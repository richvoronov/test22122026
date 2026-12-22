import { useState } from 'react'

import { useAnalytics } from '#entities/analytics/index.ts'
import { ImportDialog } from '#features/importReport/index.ts'
import { Button } from '#shared/ui/Button.tsx'

import { useFilters } from '../model/useFilters.ts'
import styles from './AnalyticsPage.module.css'
import { DailyChart } from './DailyChart.tsx'
import { Filters } from './Filters.tsx'
import { ProductDetails } from './ProductDetails.tsx'
import { ProductsTable } from './ProductsTable.tsx'
import { RevenueStructure } from './RevenueStructure.tsx'
import { Totals } from './Totals.tsx'

export const AnalyticsPage = () => {
  const [filters, changeFilters] = useFilters()
  const [openProductId, setOpenProductId] = useState<number | null>(null)
  const [isImportOpen, setIsImportOpen] = useState(false)
  const { data: report, error, isPending, isPlaceholderData, refetch } = useAnalytics(filters)
  const openProduct = report?.products.find(({ id }) => id === openProductId)

  return (
    <main className={styles.page}>
      <header className={styles.header}>
        <h1>Прибыльность товаров</h1>
        <Button onClick={() => setIsImportOpen(true)}>Загрузить отчёт</Button>
      </header>

      <Filters filters={filters} report={report ?? null} onChange={changeFilters} />

      {error && (
        <div className={styles.error} role="alert">
          <p>{error.message}</p>
          <Button onClick={() => void refetch()}>Повторить</Button>
        </div>
      )}
      {isPending && <p className={styles.message}>Считаем прибыль…</p>}
      {report === null && (
        <p className={styles.message}>Продаж пока нет. Загрузите отчёт площадки.</p>
      )}

      {report && !error && (
        <div className={styles.report} aria-busy={isPlaceholderData}>
          <Totals report={report} />
          {report.products.length === 0 ? (
            <p className={styles.message}>За этот период продаж нет. Выберите другие даты.</p>
          ) : (
            <>
              <div className={styles.overview}>
                <DailyChart days={report.days} />
                <RevenueStructure marketplaces={report.marketplaces} />
              </div>
              <ProductsTable products={report.products} onProductOpen={setOpenProductId} />
            </>
          )}
        </div>
      )}

      {report && openProduct && (
        <ProductDetails
          product={openProduct}
          report={report}
          onClose={() => setOpenProductId(null)}
        />
      )}
      {isImportOpen && <ImportDialog onClose={() => setIsImportOpen(false)} />}
    </main>
  )
}
