import { useState, type FormEvent } from 'react'

import { MARKETPLACE_NAME, type Marketplace } from '#entities/analytics/index.ts'
import { Button } from '#shared/ui/Button.tsx'
import { Dialog } from '#shared/ui/Dialog.tsx'
import { FormError } from '#shared/ui/FormError.tsx'
import { SegmentedControl } from '#shared/ui/SegmentedControl.tsx'

import { useImportReport } from '../api/useImportReport.ts'
import { useImports } from '../api/useImports.ts'
import styles from './ImportDialog.module.css'

const MARKETPLACES = [
  { value: 'ozon' as const, label: MARKETPLACE_NAME.ozon },
  { value: 'wildberries' as const, label: MARKETPLACE_NAME.wildberries },
]

const dateTime = new Intl.DateTimeFormat('ru-RU', { dateStyle: 'medium', timeStyle: 'short' })

export const ImportDialog = ({ onClose }: { onClose: () => void }) => {
  const [marketplace, setMarketplace] = useState<Marketplace>('ozon')
  const [file, setFile] = useState<File | null>(null)
  const { mutate, reset, data: result, error, isPending } = useImportReport()
  const { data: imports } = useImports()

  const handleMarketplaceChange = (value: Marketplace) => {
    setMarketplace(value)
    reset()
  }

  const handleFileChange = (files: FileList | null) => {
    setFile(files?.[0] ?? null)
    reset()
  }

  const handleSubmit = (event: FormEvent) => {
    event.preventDefault()
    if (file) mutate({ marketplace, file })
  }

  return (
    <Dialog title="Загрузить отчёт" onClose={onClose}>
      <form className={styles.form} onSubmit={handleSubmit}>
        <SegmentedControl
          label="Площадка отчёта"
          options={MARKETPLACES}
          value={marketplace}
          onChange={handleMarketplaceChange}
        />
        <input
          type="file"
          accept=".csv,text/csv"
          required
          aria-label="Файл отчёта"
          onChange={(event) => handleFileChange(event.target.files)}
        />
        <p className={styles.hint}>
          CSV в кодировке UTF-8.{' '}
          <a href={`/samples/${marketplace}-22-12.csv`} download>
            Скачать пример для {MARKETPLACE_NAME[marketplace]}
          </a>
          . Файл можно загрузить повторно: операции не задвоятся, исправленные обновятся.
        </p>
        <Button type="submit" disabled={!file || isPending}>
          {isPending ? 'Загружаем…' : 'Загрузить'}
        </Button>
      </form>

      {error && <FormError message={error.message} />}

      {result && (
        <section role="status">
          <h3>Отчёт загружен</h3>
          <p>
            Новых операций — {result.added}, исправлено — {result.updated}, без изменений —{' '}
            {result.unchanged}.
          </p>
          {result.errors.length > 0 && (
            <>
              <p className={styles.rejected}>
                Не загружено строк — {result.errors.length}. Исправьте их и загрузите файл ещё раз.
              </p>
              <ul className={styles.errors}>
                {result.errors.map(({ line, message }) => (
                  <li key={line}>
                    Строка {line}: {message}
                  </li>
                ))}
              </ul>
            </>
          )}
        </section>
      )}

      {imports && imports.length > 0 && (
        <section>
          <h3>Последние загрузки</h3>
          <ul className={styles.imports}>
            {imports.map((item) => (
              <li key={item.id}>
                <span>
                  {MARKETPLACE_NAME[item.marketplace]}, {item.fileName}
                </span>
                <span className={styles.hint}>
                  {dateTime.format(new Date(item.importedAtUtc))} · новых {item.added}, исправлено{' '}
                  {item.updated}, отклонено {item.rejected}
                </span>
              </li>
            ))}
          </ul>
        </section>
      )}
    </Dialog>
  )
}
