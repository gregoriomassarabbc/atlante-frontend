import type { ComponentProps } from 'react'

export function CloseIcon(props: ComponentProps<'svg'>) {
  return (
    <svg viewBox="0 0 18 18" fill="none" stroke="currentColor" {...props}>
      <path
        d="M4.5 4.5L13.5 13.5M4.5 13.5L13.5 4.5"
        strokeWidth="1.275"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  )
}
