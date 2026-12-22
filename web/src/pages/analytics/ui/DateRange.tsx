import { useEffect, useState } from 'react'

import { isIsoDate } from '#shared/lib/isIsoDate.ts'
import { Input } from '#shared/ui/index.ts'

import { styles } from './Filters.styles.ts'

const TYPING_PAUSE_MS = 900

type Range = { from: string; to: string }
type DateRangeProps = Range & { onChange: (range: Range) => void }

export const DateRange = ({ from, to, onChange }: DateRangeProps) => {
  const [draft, setDraft] = useState<Range>({ from, to })
  const [applied, setApplied] = useState<Range>({ from, to })

  if (applied.from !== from || applied.to !== to) {
    setApplied({ from, to })
    setDraft({ from, to })
  }

  const isChanged = draft.from !== from || draft.to !== to
  const isValid = isIsoDate(draft.from) && isIsoDate(draft.to) && draft.from <= draft.to

  const applyDraft = () => {
    if (isChanged && isValid) onChange(draft)
  }

  useEffect(() => {
    if (!isChanged || !isValid) return
    const timer = setTimeout(() => onChange(draft), TYPING_PAUSE_MS)
    return () => clearTimeout(timer)
  }, [draft, isChanged, isValid, onChange])

  const getInputProps = (key: keyof Range) => ({
    className: styles.date,
    type: 'date',
    value: draft[key],
    validationState: (isChanged && !isValid) || undefined,
    onChange: (event: { target: { value: string } }) =>
      setDraft((current) => ({ ...current, [key]: event.target.value })),
    onBlur: applyDraft,
    onKeyDown: (event: { key: string }) => {
      if (event.key === 'Enter') applyDraft()
    },
  })

  return (
    <div className={styles.range}>
      <Input {...getInputProps('from')} aria-label="Начало периода" />
      <span aria-hidden="true">–</span>
      <Input {...getInputProps('to')} aria-label="Конец периода" />
    </div>
  )
}
