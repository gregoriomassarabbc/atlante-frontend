import { useId } from 'react'
import type { ComponentProps } from 'react'
import './primitives.css'

type TextFieldProps = Omit<
  ComponentProps<'input'>,
  'value' | 'defaultValue'
> & {
  label: string
  value: string
  message?: string
  isError?: boolean
}

export function TextField({
  label,
  value,
  message,
  isError = false,
  id,
  className,
  'aria-describedby': describedBy,
  ...props
}: TextFieldProps) {
  const generatedId = useId()
  const inputId = id ?? generatedId
  const messageId = `${inputId}-message`
  return (
    <div className={`ds-field ${className ?? ''}`}>
      <label className="text-label-default ds-single-line" htmlFor={inputId}>
        {label}
      </label>
      <input
        {...props}
        id={inputId}
        value={value}
        className="ds-field__input text-body-default"
        aria-invalid={isError || undefined}
        aria-describedby={
          [describedBy, message ? messageId : undefined]
            .filter(Boolean)
            .join(' ') || undefined
        }
      />
      {message && (
        <span
          id={messageId}
          className="ds-field__message text-metadata-default"
          data-error={isError}
        >
          {message}
        </span>
      )}
    </div>
  )
}
