import type { ComponentProps } from 'react'
import './primitives.css'

type ChipProps = ComponentProps<'span'> & {
  tone: 'accent' | 'success' | 'warning'
}

export function Chip({ tone, className, children, ...props }: ChipProps) {
  if (!['accent', 'success', 'warning'].includes(tone)) {
    throw new Error('Unsupported semantic chip tone')
  }
  return (
    <span
      {...props}
      data-tone={tone}
      className={`ds-chip text-metadata-default ${className ?? ''}`}
    >
      <span className="ds-single-line">{children}</span>
    </span>
  )
}
