import type { ComponentProps } from 'react'
import './primitives.css'

type SkeletonProps = ComponentProps<'div'> & {
  shape?: 'line' | 'short' | 'row' | 'task'
}

export function Skeleton({
  shape = 'line',
  className,
  ...props
}: SkeletonProps) {
  return (
    <div
      {...props}
      aria-hidden="true"
      className={`ds-skeleton ds-skeleton--${shape} ${shape === 'task' ? '' : 'ds-skeleton__shimmer'} ${className ?? ''}`}
    >
      {shape === 'task' && (
        <>
          <div className="ds-skeleton__id ds-skeleton__shimmer" />
          <div className="ds-skeleton__title ds-skeleton__shimmer" />
          <div className="ds-skeleton__description ds-skeleton__shimmer" />
        </>
      )}
    </div>
  )
}
