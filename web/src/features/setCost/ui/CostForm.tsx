import { useState, type FormEvent } from 'react'

import { reatomComponent } from '@reatom/react'

import type { Product } from '#entities/analytics/index.ts'
import { formatExactRubles, formatFullDay } from '#shared/lib/format.ts'
import { parseRubles } from '#shared/lib/parseRubles.ts'
import { Button, FormError, Input } from '#shared/ui/index.ts'

import { setCostAction } from '../model/setCost.ts'
import { styles } from './CostForm.styles.ts'

type CostFormProps = { product: Product; defaultDate: string }

export const CostForm = reatomComponent(({ product, defaultDate }: CostFormProps) => {
  const [amount, setAmount] = useState('')
  const [effectiveFrom, setEffectiveFrom] = useState(defaultDate)
  const [message, setMessage] = useState<{ text: string; isError: boolean } | null>(null)
  const isSaving = !setCostAction.ready()

  const handleSubmit = async (event: FormEvent) => {
    event.preventDefault()
    const unitCost = parseRubles(amount)
    if (!unitCost) {
      setMessage({ text: 'Введите сумму больше нуля, например 410,50', isError: true })
      return
    }

    try {
      await setCostAction({ productId: product.id, effectiveFrom, unitCost })
      setAmount('')
      setMessage({ text: 'Сохранено, прибыль пересчитана.', isError: false })
    } catch (error) {
      setMessage({
        text: error instanceof Error ? error.message : 'Не удалось сохранить',
        isError: true,
      })
    }
  }

  return (
    <section className={styles.root}>
      <h3 className={styles.title}>Себестоимость за штуку</h3>
      {product.costs.length > 0 ? (
        <dl className={styles.costs}>
          {product.costs.map((cost) => (
            <div key={cost.effectiveFrom} style={{ display: 'contents' }}>
              <dt className={styles.date}>с {formatFullDay(cost.effectiveFrom)}</dt>
              <dd>{formatExactRubles(cost.unitCost)}</dd>
            </div>
          ))}
        </dl>
      ) : (
        <p className={styles.hint}>Не внесена.</p>
      )}
      <form className={styles.form} onSubmit={(event) => void handleSubmit(event)}>
        <Input
          className={styles.field}
          label="Новая, ₽"
          inputMode="decimal"
          value={amount}
          validationState={message?.isError || undefined}
          onChange={(event) => setAmount(event.target.value)}
        />
        <Input
          className={styles.field}
          type="date"
          label="Действует с"
          value={effectiveFrom}
          onChange={(event) => setEffectiveFrom(event.target.value)}
        />
        <Button type="submit" variant="solid" colorPalette="accent" loading={isSaving}>
          Сохранить
        </Button>
      </form>
      <p className={styles.hint}>Действует с выбранной даты до следующего изменения.</p>
      {message?.isError && <FormError message={message.text} />}
      {message && !message.isError && <p role="status">{message.text}</p>}
    </section>
  )
}, 'CostForm')
