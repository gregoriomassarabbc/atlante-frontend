import type { ComponentProps } from 'react'

export function WarningIcon(props: ComponentProps<'svg'>) {
  return (
    <svg
      viewBox="0 0 18 18"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.275"
      strokeLinecap="round"
      strokeLinejoin="round"
      {...props}
    >
      <path d="M9 2.25L16.5 15.75H1.5L9 2.25Z" />
      <path d="M9 6.75V10.5M9 12.75V12.825" />
    </svg>
  )
}
