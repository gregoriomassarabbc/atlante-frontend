import type { ComponentProps } from 'react'
import './primitives.css'

type BannerProps = ComponentProps<'section'> & {
  tone: 'error' | 'warning' | 'success'
  title: string
}

export function Banner({
  tone,
  title,
  children,
  className,
  ...props
}: BannerProps) {
  return (
    <section
      {...props}
      className={`ds-banner ${className ?? ''}`}
      data-tone={tone}
      role={tone === 'error' ? 'alert' : 'status'}
    >
      <strong className="ds-banner__title text-label-default">{title}</strong>
      <div className="text-body-default">{children}</div>
    </section>
  )
}
