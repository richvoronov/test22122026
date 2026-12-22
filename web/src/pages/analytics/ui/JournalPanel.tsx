import { useState } from 'react'

import { reatomComponent } from '@reatom/react'

import { MARKETPLACE_NAME, reportResource } from '#entities/analytics/index.ts'
import {
  BatchList,
  getExpenses,
  getProfit,
  getRevenue,
  journalResource,
  OPERATION_NAME,
  type Operation,
  type Receipt,
} from '#entities/journal/index.ts'
import { deleteFailureAtom, DeleteButton } from '#features/deleteOperation/index.ts'
import { formatDay, formatRubles, formatUnits } from '#shared/lib/format.ts'
import { useVisibleCount } from '#shared/lib/useVisibleCount.ts'
import { PAGE_SECTION } from '#shared/model/pageSection.ts'
import { Button, FormError, Panel, SegmentGroup, Table } from '#shared/ui/index.ts'
import { cx } from '#styled-system/css'

import { styles } from './JournalPanel.styles.ts'

type View = 'operations' | 'receipts'

const VIEWS = [
  { value: 'operations' as const, label: 'Продажи и расходы' },
  { value: 'receipts' as const, label: 'Поступления' },
]

const OPERATION_COLUMNS = ['Выручка', 'Расходы', 'Себестоимость', 'Прибыль']
const RECEIPT_COLUMNS = ['Поступило', 'Цена закупки', 'Сумма', 'Осталось', 'Сумма остатка']

const Head = ({ columns }: { columns: string[] }) => (
  <Table.Head>
    <Table.Row>
      <Table.ColumnHeader>Дата</Table.ColumnHeader>
      <Table.ColumnHeader>Операция</Table.ColumnHeader>
      {columns.map((name) => (
        <Table.ColumnHeader key={name} className={styles.number}>
          {name}
        </Table.ColumnHeader>
      ))}
      <Table.ColumnHeader className={styles.action} />
    </Table.Row>
  </Table.Head>
)

const OperationRow = ({ operation }: { operation: Operation }) => {
  const profit = operation.isCounted ? getProfit(operation) : null
  return (
    <Table.Row className={styles.row}>
      <Table.Cell className={styles.date}>{formatDay(operation.date)}</Table.Cell>
      <Table.Cell className={styles.name}>
        {OPERATION_NAME[operation.kind]}: {operation.productName}
        {operation.quantity > 0 && `, ${formatUnits(operation.quantity)}`}
        <span className={styles.meta}>
          {MARKETPLACE_NAME[operation.marketplace]}, № {operation.number}
        </span>
        {operation.batches.length > 0 && (
          <span className={styles.meta}>
            {operation.kind === 'return' ? 'Вернулось: ' : 'Списано: '}
            <BatchList batches={operation.batches} />
          </span>
        )}
      </Table.Cell>
      <Table.Cell className={styles.number}>{formatRubles(getRevenue(operation))}</Table.Cell>
      <Table.Cell className={styles.number}>{formatRubles(getExpenses(operation))}</Table.Cell>
      <Table.Cell className={styles.number}>{formatRubles(operation.cost)}</Table.Cell>
      <Table.Cell className={cx(styles.number, (profit ?? 0) < 0 && styles.negative)}>
        {formatRubles(profit)}
      </Table.Cell>
      <Table.Cell className={styles.action}>
        {operation.isManual && operation.kind === 'sale' && (
          <DeleteButton
            path={`/sales/${encodeURIComponent(operation.number)}`}
            label="Удалить продажу"
            question={`Удалить продажу «${operation.productName}», ${formatUnits(operation.quantity)}? Её реклама тоже удалится.`}
          />
        )}
      </Table.Cell>
    </Table.Row>
  )
}

const ReceiptRow = ({ receipt }: { receipt: Receipt }) => (
  <Table.Row className={styles.row}>
    <Table.Cell className={styles.date}>{formatDay(receipt.date)}</Table.Cell>
    <Table.Cell className={styles.name}>{receipt.productName}</Table.Cell>
    <Table.Cell className={styles.number}>{formatUnits(receipt.quantity)}</Table.Cell>
    <Table.Cell className={styles.number}>{formatRubles(receipt.unitCost)}</Table.Cell>
    <Table.Cell className={styles.number}>
      {formatRubles(receipt.quantity * receipt.unitCost)}
    </Table.Cell>
    <Table.Cell className={styles.number}>{formatUnits(receipt.remaining)}</Table.Cell>
    <Table.Cell className={styles.number}>
      {formatRubles(receipt.remaining * receipt.unitCost)}
    </Table.Cell>
    <Table.Cell className={styles.action}>
      <DeleteButton
        path={`/receipts/${receipt.id}`}
        label="Удалить поступление"
        question={`Удалить поступление «${receipt.productName}», ${formatUnits(receipt.quantity)}? Себестоимость продаж пересчитается.`}
      />
    </Table.Cell>
  </Table.Row>
)

export const JournalPanel = reatomComponent(() => {
  const [view, setView] = useState<View>('operations')
  const [visibleCount, showMore] = useVisibleCount()
  const journal = journalResource.data()
  const from = reportResource.data()?.from ?? ''
  const operations = journal?.operations ?? []
  const receipts = journal?.receipts.filter(({ date }) => date >= from) ?? []
  const count = view === 'operations' ? operations.length : receipts.length

  return (
    <Panel
      id={PAGE_SECTION.Journal}
      title="Операции"
      count={count}
      actions={
        <SegmentGroup
          aria-label="Какие операции показать"
          className={styles.segments}
          items={VIEWS}
          value={view}
          onValueChange={({ value }) => setView(value)}
        />
      }
    >
      <div className={styles.scroll}>
        <Table.Root className={styles.table}>
          <Head columns={view === 'operations' ? OPERATION_COLUMNS : RECEIPT_COLUMNS} />
          <Table.Body>
            {view === 'operations'
              ? operations
                  .slice(0, visibleCount)
                  .map((operation) => <OperationRow key={operation.id} operation={operation} />)
              : receipts
                  .slice(0, visibleCount)
                  .map((receipt) => <ReceiptRow key={receipt.id} receipt={receipt} />)}
          </Table.Body>
        </Table.Root>
        {journal && count === 0 && <p className={styles.empty}>За этот период операций нет.</p>}
      </div>
      {deleteFailureAtom() && <FormError message={deleteFailureAtom() ?? ''} />}
      {journalResource.error() && (
        <p className={styles.empty} role="alert">
          Не удалось загрузить операции.
        </p>
      )}
      {count > visibleCount && (
        <Button variant="outline" className={styles.more} onClick={showMore}>
          Показать ещё, осталось {count - visibleCount}
        </Button>
      )}
    </Panel>
  )
}, 'JournalPanel')
