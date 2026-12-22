import { useState, type ChangeEvent, type FormEvent } from 'react'

import { reatomComponent } from '@reatom/react'

import { MARKETPLACE_NAME, reportResource, type Marketplace } from '#entities/analytics/index.ts'
import { formatRubles } from '#shared/lib/format.ts'
import { parseRubles } from '#shared/lib/parseRubles.ts'
import { Button, FormError, Input, SegmentGroup, SidePanel } from '#shared/ui/index.ts'

import {
  addReceiptAction,
  addSaleAction,
  isAddOpenAtom,
  operationTypeAtom,
  productOptionsResource,
  type OperationType,
} from '../model/addOperation.ts'
import { styles } from './AddOperationPanel.styles.ts'

const TYPES = [
  { value: 'sale' as const, label: 'Продажа' },
  { value: 'receipt' as const, label: 'Поступление' },
]

const EMPTY = { quantity: '1', price: '', commission: '', logistics: '', advertising: '' }
type Field = keyof typeof EMPTY
type Message = { text: string; tone: 'error' | 'warning' | 'success' }

const parseOptional = (text: string) => (text.trim() === '' ? 0 : parseRubles(text))

const AddOperationForm = reatomComponent(({ defaultDate }: { defaultDate: string }) => {
  const type = operationTypeAtom()
  const products = productOptionsResource.data()
  const [values, setValues] = useState(EMPTY)
  const [selectedProductId, setSelectedProductId] = useState<number | null>(null)
  const [marketplace, setMarketplace] = useState<Marketplace>('ozon')
  const [date, setDate] = useState(defaultDate)
  const [message, setMessage] = useState<Message | null>(null)

  const productId = selectedProductId ?? products[0]?.id
  const isSaving = !addReceiptAction.ready() || !addSaleAction.ready()
  const quantity = /^\d+$/.test(values.quantity.trim()) ? Number(values.quantity) : 0
  const price = parseRubles(values.price)

  const getFieldProps = (field: Field) => ({
    value: values[field],
    onChange: (event: ChangeEvent<HTMLInputElement>) => {
      setValues((current) => ({ ...current, [field]: event.target.value }))
      setMessage(null)
    },
  })

  const save = async (): Promise<Message> => {
    const [commission, logistics, advertising] = [
      parseOptional(values.commission),
      parseOptional(values.logistics),
      parseOptional(values.advertising),
    ]
    if (productId === undefined) return { text: 'Выберите товар', tone: 'error' }
    if (quantity < 1) return { text: 'Количество — целое число больше нуля', tone: 'error' }
    if (!price) return { text: 'Введите цену больше нуля, например 1500', tone: 'error' }
    if (commission === null || logistics === null || advertising === null)
      return { text: 'Расходы введите числом, например 150,50', tone: 'error' }

    if (type === 'receipt') {
      await addReceiptAction({ productId, date, quantity, unitCost: price })
      return { text: 'Поступление добавлено. Остатки и прибыль пересчитаны.', tone: 'success' }
    }

    const missingUnits = await addSaleAction({
      marketplace,
      productId,
      date,
      quantity,
      unitPrice: price,
      commission,
      logistics,
      advertising,
    })
    return missingUnits > 0
      ? {
          text: `Продажа добавлена, но на эту дату не хватает товара: ${missingUnits} шт. Прибыль по нему неизвестна, пока нет поступления.`,
          tone: 'warning',
        }
      : { text: 'Продажа добавлена. Прибыль и остатки пересчитаны.', tone: 'success' }
  }

  const handleSubmit = async (event: FormEvent) => {
    event.preventDefault()
    try {
      const result = await save()
      setMessage(result)
      if (result.tone !== 'error') setValues(EMPTY)
    } catch (error) {
      setMessage({
        text: error instanceof Error ? error.message : 'Не удалось сохранить',
        tone: 'error',
      })
    }
  }

  return (
    <form className={styles.form} onSubmit={(event) => void handleSubmit(event)}>
      <SegmentGroup
        aria-label="Что добавить"
        className={styles.segments}
        items={TYPES}
        value={type}
        onValueChange={({ value }: { value: OperationType }) => {
          operationTypeAtom.set(value)
          setMessage(null)
        }}
      />
      <div className={styles.fields}>
        <label className={styles.label}>
          Товар
          <select
            className={styles.select}
            value={productId ?? ''}
            onChange={(event) => setSelectedProductId(Number(event.target.value))}
          >
            {products.map(({ id, name }) => (
              <option key={id} value={id}>
                {name}
              </option>
            ))}
          </select>
        </label>
        {type === 'sale' && (
          <label className={styles.label}>
            Площадка
            <select
              className={styles.select}
              value={marketplace}
              onChange={(event) => setMarketplace(event.target.value as Marketplace)}
            >
              {Object.entries(MARKETPLACE_NAME).map(([value, name]) => (
                <option key={value} value={value}>
                  {name}
                </option>
              ))}
            </select>
          </label>
        )}
        <Input
          type="date"
          label="Дата"
          value={date}
          onChange={(event) => setDate(event.target.value)}
        />
        <Input label="Количество, шт." inputMode="numeric" {...getFieldProps('quantity')} />
        <Input
          label={type === 'sale' ? 'Цена продажи за штуку, ₽' : 'Цена закупки за штуку, ₽'}
          inputMode="decimal"
          {...getFieldProps('price')}
        />
        {type === 'sale' && (
          <>
            <Input
              label="Комиссия за всю продажу, ₽"
              inputMode="decimal"
              placeholder="0"
              {...getFieldProps('commission')}
            />
            <Input
              label="Логистика, ₽"
              inputMode="decimal"
              placeholder="0"
              {...getFieldProps('logistics')}
            />
            <Input
              label="Реклама, ₽"
              inputMode="decimal"
              placeholder="0"
              {...getFieldProps('advertising')}
            />
          </>
        )}
      </div>
      <p className={styles.hint}>
        {quantity > 0 && price ? `Сумма — ${formatRubles(quantity * price)}. ` : ''}
        Дата может быть прошлой: себестоимость следующих продаж пересчитается.
      </p>
      <Button
        type="submit"
        variant="solid"
        colorPalette="accent"
        loading={isSaving}
        className={styles.submit}
      >
        {type === 'sale' ? 'Добавить продажу' : 'Добавить поступление'}
      </Button>
      {message?.tone === 'error' && <FormError message={message.text} />}
      {message && message.tone !== 'error' && (
        <p role="status" className={message.tone === 'warning' ? styles.warning : undefined}>
          {message.text}
        </p>
      )}
    </form>
  )
}, 'AddOperationForm')

export const AddOperationPanel = reatomComponent(
  () => (
    <SidePanel
      isOpen={isAddOpenAtom()}
      title="Новая операция"
      onClose={() => isAddOpenAtom.setFalse()}
    >
      <AddOperationForm
        defaultDate={reportResource.data()?.dataTo ?? new Date().toISOString().slice(0, 10)}
      />
    </SidePanel>
  ),
  'AddOperationPanel',
)
