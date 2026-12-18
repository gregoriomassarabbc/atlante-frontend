import type { ComponentType, ComponentProps } from 'react'
import './primitives.css'

export type SvgIcon = ComponentType<ComponentProps<'svg'>>

type IconProps = {
  icon: SvgIcon
  label?: string
  tone?: 'inherit' | 'primary' | 'muted' | 'danger'
  className?: string
}

export function Icon({
  icon: Svg,
  label,
  tone = 'inherit',
  className,
}: IconProps) {
  return (
    <Svg
      className={`ds-icon ds-icon--${tone} ${className ?? ''}`}
      aria-hidden={label ? undefined : true}
      role={label ? 'img' : undefined}
      aria-label={label}
      focusable="false"
    />
  )
}
