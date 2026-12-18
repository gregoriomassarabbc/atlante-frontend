import type { ComponentProps, ReactNode } from 'react'
import './primitives.css'

type NavigationItemProps = ComponentProps<'a'> & {
  isSelected?: boolean
  leading?: ReactNode
}

export function NavigationItem({
  isSelected,
  leading,
  children,
  className,
  ...props
}: NavigationItemProps) {
  return (
    <a
      {...props}
      className={`ds-navigation-item text-label-default ${className ?? ''}`}
      aria-current={isSelected ? 'page' : undefined}
    >
      {leading}
      <span className="ds-single-line">{children}</span>
    </a>
  )
}
