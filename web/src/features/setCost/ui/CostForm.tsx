import { useState, type FormEvent } from 'react'

import { formatExactRubles } from '#shared/lib/format.ts'
import { parseRubles } from '#shared/lib/parseRubles.ts'
import { Button } from '#shared/ui/Button.tsx'
import { FormError } from '#shared/ui/FormError.tsx'
import inputStyles from '#shared/ui/Input.module.css'

import { useSetCost } from '../api/useSetCost.ts'
import styles from './CostForm.module.css'

type CostFormProps = {
  productId: number
  unitCost: number | null
  defaultDate: string
}

export const CostForm = ({ productId, unitCost, defaultDate }: CostFormProps) => {
  const [amount, setAmount] = useState('')
  const [effectiveFrom, setEffectiveFrom] = useState(defaultDate)
  const [isInvalid, setIsInvalid] = useState(false)
  const { mutate, error, isPending, isSuccess } = useSetCost(productId)

  const handleSubmit = (event: FormEvent) => {
    event.preventDefault()
    const kopecks = parseRubles(amount)
    setIsInvalid(!kopecks)
    if (kopecks) mutate({ effectiveFrom, unitCost: kopecks }, { onSuccess: () => setAmount('') })
  }

  return (
    <section>
      <h3>Себестоимость</h3>
      <p className={styles.hint}>
        {unitCost === null
          ? 'Не внесена.'
          : `На конец периода — ${formatExactRubles(unitCost)} за штуку.`}{' '}
        Новое значение действует с выбранной даты, прошлые дни не меняются.
      </p>
      <form className={styles.form} onSubmit={handleSubmit}>
        <label className={styles.field}>
          За штуку, ₽
          <input
            className={inputStyles.input}
            inputMode="decimal"
            required
            value={amount}
            aria-invalid={isInvalid}
            onChange={(event) => setAmount(event.target.value)}
          />
        </label>
        <label className={styles.field}>
          Действует с
          <input
            type="date"
            className={inputStyles.input}
            required
            value={effectiveFrom}
            onChange={(event) => setEffectiveFrom(event.target.value)}
          />
        </label>
        <Button type="submit" disabled={isPending}>
          Сохранить
        </Button>
      </form>
      {isInvalid && <FormError message="Введите сумму больше нуля, например 410,50" />}
      {error && !isInvalid && <FormError message={error.message} />}
      {isSuccess && !isInvalid && <p role="status">Сохранено, прибыль пересчитана.</p>}
    </section>
  )
}
