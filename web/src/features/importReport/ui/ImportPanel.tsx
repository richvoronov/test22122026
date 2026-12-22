import { useState, type FormEvent } from 'react'

import { reatomComponent } from '@reatom/react'

import { MARKETPLACE_NAME } from '#entities/analytics/index.ts'
import { formatDateTime } from '#shared/lib/format.ts'
import { Button, FormError, SegmentGroup, SidePanel } from '#shared/ui/index.ts'

import type { ImportResult } from '../api/types.ts'
import {
  changeMarketplaceAction,
  failureAtom,
  importReportAction,
  isImportOpenAtom,
  marketplaceAtom,
  recentImportsResource,
  resetResultAction,
  resultAtom,
} from '../model/importReport.ts'
import { styles } from './ImportPanel.styles.ts'

const MARKETPLACES = [
  { value: 'ozon' as const, label: MARKETPLACE_NAME.ozon },
  { value: 'wildberries' as const, label: MARKETPLACE_NAME.wildberries },
]

const Result = ({ result }: { result: ImportResult }) => {
  const { added, updated, unchanged, rejected, errors } = result
  return (
    <section role="status">
      <h3 className={styles.title}>
        {added + updated + unchanged > 0 ? 'Отчёт загружен' : 'Ни одна строка не загружена'}
      </h3>
      <p>
        Новых операций — {added}, исправлено — {updated}, без изменений — {unchanged}.
      </p>
      {rejected > 0 && (
        <>
          <p className={styles.rejected}>
            Не загружено строк — {rejected}. Исправьте их и загрузите файл ещё раз.
          </p>
          <ul className={styles.errors}>
            {errors.map(({ line, message }) => (
              <li key={line}>
                Строка {line}: {message}
              </li>
            ))}
            {rejected > errors.length && <li>И ещё {rejected - errors.length}.</li>}
          </ul>
        </>
      )}
    </section>
  )
}

export const ImportPanel = reatomComponent(() => {
  const [file, setFile] = useState<File | null>(null)
  const marketplace = marketplaceAtom()
  const result = resultAtom()
  const failure = failureAtom()
  const recentImports = recentImportsResource.data()
  const isImporting = !importReportAction.ready()

  const handleSubmit = (event: FormEvent) => {
    event.preventDefault()
    if (file) void importReportAction(file)
  }

  return (
    <SidePanel
      isOpen={isImportOpenAtom()}
      title="Загрузить отчёт"
      onClose={() => {
        isImportOpenAtom.setFalse()
        setFile(null)
      }}
    >
      <form className={styles.form} onSubmit={handleSubmit}>
        <SegmentGroup
          aria-label="Площадка отчёта"
          width="auto"
          items={MARKETPLACES}
          value={marketplace}
          disabled={isImporting}
          onValueChange={({ value }) => changeMarketplaceAction(value)}
        />
        <input
          type="file"
          disabled={isImporting}
          accept=".csv,text/csv"
          aria-label="Файл отчёта"
          className={styles.file}
          onClick={(event) => {
            event.currentTarget.value = ''
            setFile(null)
          }}
          onChange={(event) => {
            setFile(event.target.files?.[0] ?? null)
            resetResultAction()
          }}
        />
        <p className={styles.hint}>
          CSV в кодировке UTF-8.{' '}
          <a className={styles.link} href={`/samples/${marketplace}-22-12.csv`} download>
            Скачать пример для {MARKETPLACE_NAME[marketplace]}
          </a>
          . Файл можно загрузить повторно: операции не задвоятся, исправленные обновятся.
        </p>
        <Button
          type="submit"
          variant="solid"
          colorPalette="accent"
          disabled={!file}
          loading={isImporting}
        >
          Загрузить
        </Button>
      </form>

      {failure && <FormError message={failure} />}
      {result && <Result result={result} />}

      {recentImportsResource.error() && (
        <FormError message="Не удалось показать последние загрузки" />
      )}
      {recentImports.length > 0 && (
        <section>
          <h3 className={styles.title}>Последние загрузки</h3>
          <ul>
            {recentImports.map((item) => (
              <li key={item.id} className={styles.record}>
                <span>
                  {MARKETPLACE_NAME[item.marketplace]}, {item.fileName}
                </span>
                <span className={styles.hint}>
                  {formatDateTime(item.importedAtUtc)} · новых {item.added}, исправлено{' '}
                  {item.updated}, отклонено {item.rejected}
                </span>
              </li>
            ))}
          </ul>
        </section>
      )}
    </SidePanel>
  )
}, 'ImportPanel')
