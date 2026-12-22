import styles from './SegmentedControl.module.css'

type Option<T> = { value: T; label: string }

type SegmentedControlProps<T> = {
  label: string
  options: readonly Option<T>[]
  value: T
  onChange: (value: T) => void
}

export const SegmentedControl = <T extends string | number | null>({
  label,
  options,
  value,
  onChange,
}: SegmentedControlProps<T>) => (
  <div className={styles.root} role="group" aria-label={label}>
    {options.map((option) => (
      <button
        key={option.value}
        type="button"
        className={styles.option}
        aria-pressed={option.value === value}
        onClick={() => onChange(option.value)}
      >
        {option.label}
      </button>
    ))}
  </div>
)
