import { useId, useImperativeHandle, useLayoutEffect, useRef } from 'react'
import type { ComponentProps } from 'react'
import './primitives.css'

type MultilineFieldProps = Omit<
  ComponentProps<'textarea'>,
  'value' | 'defaultValue'
> & {
  label: string
  value: string
  kind?: 'title' | 'general' | 'description'
  message?: string
  isError?: boolean
}

export function MultilineField({
  label,
  value,
  kind = 'general',
  message,
  isError = false,
  id,
  className,
  ref,
  'aria-describedby': describedBy,
  ...props
}: MultilineFieldProps) {
  const generatedId = useId()
  const inputId = id ?? generatedId
  const messageId = `${inputId}-message`
  const element = useRef<HTMLTextAreaElement>(null)
  const scaleMeasure = useRef<HTMLSpanElement>(null)
  useImperativeHandle(ref, () => element.current!, [])

  useLayoutEffect(() => {
    const textarea = element.current
    if (!textarea) return
    let disposed = false
    const resize = () => {
      if (disposed) return
      textarea.style.height = 'auto'
      const style = getComputedStyle(textarea)
      const border =
        parseFloat(style.borderTopWidth) + parseFloat(style.borderBottomWidth)
      textarea.style.height = `${Math.ceil(textarea.scrollHeight + (border || 0))}px`
    }
    resize()
    let width = textarea.getBoundingClientRect().width
    const observer =
      typeof ResizeObserver === 'undefined'
        ? undefined
        : new ResizeObserver((entries) => {
            const nextWidth = textarea.getBoundingClientRect().width
            if (
              nextWidth !== width ||
              entries.some((entry) => entry.target === scaleMeasure.current)
            ) {
              width = nextWidth
              resize()
            }
          })
    observer?.observe(textarea)
    if (scaleMeasure.current) observer?.observe(scaleMeasure.current)
    window.addEventListener('resize', resize)
    void document.fonts?.ready.then(resize)
    return () => {
      disposed = true
      observer?.disconnect()
      window.removeEventListener('resize', resize)
    }
  }, [value])

  return (
    <div className={`ds-field ${className ?? ''}`}>
      <label className="text-label-default ds-single-line" htmlFor={inputId}>
        {label}
      </label>
      <span
        className="ds-field__scale-measure"
        ref={scaleMeasure}
        aria-hidden="true"
      />
      <textarea
        {...props}
        id={inputId}
        ref={element}
        value={value}
        rows={1}
        data-kind={kind}
        className="ds-field__input ds-field__multiline text-body-default"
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
