import type { ComponentProps } from 'react'

export function CheckmarkIcon(props: ComponentProps<'svg'>) {
  return (
    <svg viewBox="0 0 12 12" fill="none" {...props}>
      <path
        d="M2.5 6L4.5 8L9.5 3"
        stroke="currentColor"
        strokeWidth="1.25"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  )
}
