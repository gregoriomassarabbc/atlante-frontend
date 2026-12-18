import { useEffect, useImperativeHandle, useRef } from 'react'
import type { ComponentProps, ReactNode } from 'react'
import './primitives.css'

export type ButtonProps = ComponentProps<'button'> & {
  variant?: 'primary' | 'secondary' | 'destructive' | 'text'
  size?: 'compact' | 'touch'
  isLoading?: boolean
  leading?: ReactNode
}

export function Button({
  variant = 'primary',
  size = 'compact',
  type = 'button',
  isLoading = false,
  leading,
  disabled,
  className,
  children,
  ref,
  ...props
}: ButtonProps) {
  const element = useRef<HTMLButtonElement>(null)
  useImperativeHandle(ref, () => element.current!, [])

  useEffect(() => {
    const form = element.current?.form
    if (!isLoading || type !== 'submit' || !form) return
    const preventSubmission = (event: Event) => {
      event.preventDefault()
      event.stopImmediatePropagation()
    }
    form.addEventListener('submit', preventSubmission, true)
    return () => form.removeEventListener('submit', preventSubmission, true)
  }, [isLoading, type, props.form])

  return (
    <button
      {...props}
      ref={element}
      type={type}
      data-size={size}
      data-variant={variant}
      className={`ds-button text-label-default ${className ?? ''}`}
      disabled={disabled || isLoading}
      aria-busy={isLoading || undefined}
    >
      {isLoading ? <span className="ds-spinner" aria-hidden="true" /> : leading}
      <span className="ds-single-line">{children}</span>
    </button>
  )
}
