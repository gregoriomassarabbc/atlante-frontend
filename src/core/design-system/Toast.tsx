import { useEffect, useEffectEvent, useRef } from 'react'
import { IconButton } from './IconButton'
import { CloseIcon } from './icons/CloseIcon'
import './primitives.css'

export type ToastMessage = {
  id: string
  tone: 'success' | 'error'
  message: string
}

type ToastProps = {
  toast: ToastMessage | null
  onDismiss: (id: string) => void
  closeLabel: string
  className?: string
}

export function Toast({ toast, onDismiss, closeLabel, className }: ToastProps) {
  const element = useRef<HTMLDivElement>(null)
  const gesture = useRef<{
    id: string
    pointer: number
    x: number
    y: number
  } | null>(null)
  const expire = useEffectEvent((id: string) => onDismiss(id))
  const id = toast?.id
  const tone = toast?.tone
  const finishSwipe = useEffectEvent((event: PointerEvent) => {
    const start = gesture.current
    gesture.current = null
    if (!start || start.id !== toast?.id || start.pointer !== event.pointerId)
      return
    const horizontal = event.clientX - start.x
    if (horizontal >= 40 && horizontal > Math.abs(event.clientY - start.y))
      onDismiss(start.id)
  })

  useEffect(() => {
    const reset = () => {
      gesture.current = null
    }
    window.addEventListener('pointerup', finishSwipe)
    window.addEventListener('pointercancel', reset)
    window.addEventListener('blur', reset)
    return () => {
      window.removeEventListener('pointerup', finishSwipe)
      window.removeEventListener('pointercancel', reset)
      window.removeEventListener('blur', reset)
    }
  }, [])

  useEffect(() => {
    const node = element.current
    if (!node || id === undefined || tone !== 'success') return
    let remaining = 4000
    let startedAt = 0
    let timer: ReturnType<typeof setTimeout> | undefined
    let hovered = node.matches(':hover')
    let focused = node.contains(document.activeElement)
    let blurred = !document.hasFocus()
    let finished = false
    const sync = () => {
      if (finished) return
      if (hovered || focused || blurred) {
        if (timer !== undefined) {
          clearTimeout(timer)
          timer = undefined
          remaining = Math.max(0, remaining - (performance.now() - startedAt))
        }
      } else if (timer === undefined) {
        startedAt = performance.now()
        timer = setTimeout(() => {
          finished = true
          expire(id)
        }, remaining)
      }
    }
    const enter = () => {
      hovered = true
      sync()
    }
    const leave = () => {
      hovered = false
      sync()
    }
    const focus = () => {
      focused = true
      sync()
    }
    const unfocus = (event: FocusEvent) => {
      focused =
        event.relatedTarget instanceof Node &&
        node.contains(event.relatedTarget)
      sync()
    }
    const blurWindow = () => {
      blurred = true
      sync()
    }
    const focusWindow = () => {
      blurred = false
      sync()
    }
    node.addEventListener('pointerenter', enter)
    node.addEventListener('pointerleave', leave)
    node.addEventListener('focusin', focus)
    node.addEventListener('focusout', unfocus)
    window.addEventListener('blur', blurWindow)
    window.addEventListener('focus', focusWindow)
    sync()
    return () => {
      clearTimeout(timer)
      node.removeEventListener('pointerenter', enter)
      node.removeEventListener('pointerleave', leave)
      node.removeEventListener('focusin', focus)
      node.removeEventListener('focusout', unfocus)
      window.removeEventListener('blur', blurWindow)
      window.removeEventListener('focus', focusWindow)
    }
  }, [id, tone])

  if (!toast) return null
  return (
    <div
      ref={element}
      role={toast.tone === 'error' ? 'alert' : 'status'}
      aria-atomic="true"
      className={`ds-toast text-label-default ${className ?? ''}`}
      onPointerDown={(event) => {
        if (!event.isPrimary || event.button !== 0) return
        if (event.target instanceof Element && event.target.closest('button'))
          return
        gesture.current = {
          id: toast.id,
          pointer: event.pointerId,
          x: event.clientX,
          y: event.clientY,
        }
      }}
    >
      <span>{toast.message}</span>
      <IconButton
        className="ds-toast__close"
        variant="text"
        icon={CloseIcon}
        label={closeLabel}
        onClick={() => onDismiss(toast.id)}
      />
    </div>
  )
}
