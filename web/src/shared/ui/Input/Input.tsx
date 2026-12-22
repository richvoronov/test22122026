import { forwardRef } from 'react'
import type { InputHTMLAttributes, ReactNode, Ref } from 'react'

import { cx } from '#styled-system/css'
import { input } from '#styled-system/recipes'

import { Field } from '../Field/Field.tsx'
import { setRef } from '../lib/setRef.ts'

import { inputStyles } from './Input.styles.ts'

type AutoComplete = InputHTMLAttributes<HTMLInputElement>['autoComplete']

const resolveAutoComplete = (value: boolean | AutoComplete): AutoComplete => {
  if (typeof value !== 'boolean') return value

  return value ? 'on' : 'off'
}

export type InputSize = 's' | 'm' | 'l' | 'xl'
export type InputVariant = 'outline' | 'subtle' | 'flushed' | 'clear'

export type InputProps = Omit<InputHTMLAttributes<HTMLInputElement>, 'size' | 'autoComplete'> & {
  size?: InputSize
  variant?: InputVariant
  label?: ReactNode
  validationState?: boolean
  error?: string
  note?: ReactNode
  startContent?: ReactNode
  endContent?: ReactNode
  controlRef?: Ref<HTMLInputElement>
  qa?: string
  autoComplete?: boolean | AutoComplete
  classNameInput?: string
}

export const Input = forwardRef<HTMLInputElement, InputProps>(function InputComponent(
  {
    size = 'm',
    variant,
    label,
    validationState,
    error,
    note,
    startContent,
    endContent,
    controlRef,
    qa,
    id,
    className,
    classNameInput,
    defaultValue,
    value,
    onChange,
    autoComplete,
    disabled,
    required,
    ...rest
  },
  ref,
) {
  const hasError = Boolean(error)
  const invalid = validationState ?? (hasError || undefined)

  return (
    <Field.Root
      invalid={invalid}
      disabled={disabled}
      required={required}
      ids={id === undefined ? undefined : { control: id }}
      className={className}
    >
      {label && (
        <Field.Label>
          {label}
          <Field.RequiredIndicator>*</Field.RequiredIndicator>
        </Field.Label>
      )}

      <div
        data-invalid={invalid ? true : undefined}
        className={cx(input({ size, variant, disabled }), inputStyles.box, classNameInput)}
      >
        {startContent && <span className={inputStyles.affix}>{startContent}</span>}

        <Field.Input
          ref={(node) => {
            setRef(ref, node)
            setRef(controlRef, node)
          }}
          data-qa={qa}
          className={inputStyles.control}
          defaultValue={defaultValue}
          value={value}
          onChange={onChange}
          autoComplete={resolveAutoComplete(autoComplete)}
          {...rest}
        />

        {endContent && <span className={inputStyles.affix}>{endContent}</span>}
      </div>

      {note && <Field.HelperText>{note}</Field.HelperText>}
      {hasError && <Field.ErrorText>{error}</Field.ErrorText>}
    </Field.Root>
  )
})
