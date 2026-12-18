import { useEffectEvent, useId, useLayoutEffect, useRef } from 'react'
import type { ReactNode } from 'react'
import { Icon } from './Icon'
import { IconButton } from './IconButton'
import { BoardIcon } from './icons/BoardIcon'
import { CloseIcon } from './icons/CloseIcon'
import { WarningIcon } from './icons/WarningIcon'
import { usePhoneMode } from './usePhoneMode'
import './primitives.css'

export type ModalProps = {
  open: boolean
  onOpenChange: (open: boolean) => void
  title: string
  kicker: string
  closeLabel: string
  children: ReactNode
  actions?: ReactNode
  className?: string
} & (
  | {
      kind: 'dialog'
      layout: 'centered' | 'bottom'
      tone: 'neutral' | 'warning'
      isProgress?: boolean
    }
  | {
      kind: 'sheet'
      layout: 'side' | 'bottom'
      tone?: never
      isProgress?: boolean
    }
)

function focusableElements(node: HTMLDialogElement) {
  return Array.from(
    node.querySelectorAll<HTMLElement>(
      'a[href],button,input,select,textarea,[tabindex],[contenteditable="true"],summary,iframe,audio[controls],video[controls]',
    ),
  ).filter(
    (item) =>
      item.tabIndex >= 0 &&
      !item.matches(':disabled') &&
      !item.closest('[hidden],[inert]') &&
      getComputedStyle(item).visibility !== 'hidden' &&
      item.getClientRects().length > 0,
  )
}

export function Modal({
  open,
  onOpenChange,
  title,
  kicker,
  closeLabel,
  children,
  actions,
  className,
  kind,
  layout,
  tone,
  isProgress = false,
}: ModalProps) {
  const element = useRef<HTMLDialogElement>(null)
  const pointerStartedOutside = useRef(false)
  const titleId = useId()
  const phone = usePhoneMode()
  const available = kind !== 'sheet' || layout !== 'bottom' || phone
  const changeOpen = useEffectEvent((next: boolean) => onOpenChange(next))

  useLayoutEffect(() => {
    const node = element.current
    if (!node || !open) return
    if (!available) {
      changeOpen(false)
      return
    }
    const trigger =
      document.activeElement instanceof HTMLElement
        ? document.activeElement
        : null
    node.showModal()
    if (!node.contains(document.activeElement))
      (focusableElements(node)[0] ?? node).focus()
    return () => {
      node.close()
      if (trigger?.isConnected) trigger.focus()
    }
  }, [open, available])

  const outside = (x: number, y: number) => {
    const rect = element.current!.getBoundingClientRect()
    return x < rect.left || x > rect.right || y < rect.top || y > rect.bottom
  }
  return (
    <dialog
      ref={element}
      tabIndex={-1}
      aria-modal="true"
      aria-labelledby={titleId}
      aria-busy={isProgress || undefined}
      data-kind={kind}
      data-layout={layout}
      data-tone={tone}
      className={`ds-modal ${className ?? ''}`}
      onCancel={(event) => {
        event.preventDefault()
        if (!isProgress) onOpenChange(false)
      }}
      onClose={(event) => {
        if (open && !event.currentTarget.open) onOpenChange(false)
      }}
      onKeyDown={(event) => {
        if (event.key === 'Escape') {
          event.preventDefault()
          if (!isProgress) onOpenChange(false)
        } else if (event.key === 'Tab') {
          const items = focusableElements(event.currentTarget)
          const first = items[0]
          const last = items.at(-1)
          const active = document.activeElement
          if (!first || !last) {
            event.preventDefault()
            event.currentTarget.focus()
          } else if (
            event.shiftKey &&
            (active === first || active === event.currentTarget)
          ) {
            event.preventDefault()
            last.focus()
          } else if (
            !event.shiftKey &&
            (active === last || active === event.currentTarget)
          ) {
            event.preventDefault()
            first.focus()
          }
        }
      }}
      onPointerDown={(event) => {
        pointerStartedOutside.current =
          event.target === event.currentTarget &&
          outside(event.clientX, event.clientY)
      }}
      onPointerCancel={() => {
        pointerStartedOutside.current = false
      }}
      onClick={(event) => {
        const dismiss =
          pointerStartedOutside.current &&
          event.target === event.currentTarget &&
          outside(event.clientX, event.clientY)
        pointerStartedOutside.current = false
        if (dismiss && !isProgress) onOpenChange(false)
      }}
    >
      <header className="ds-modal__header">
        <div className="ds-modal__kicker-row">
          <span className="text-label-default ds-single-line">{kicker}</span>
          {!isProgress && (
            <IconButton
              className="ds-modal__close"
              variant="text"
              label={closeLabel}
              icon={CloseIcon}
              onClick={() => onOpenChange(false)}
            />
          )}
        </div>
        {kind === 'dialog' && (
          <span className="ds-modal__tile">
            <Icon
              icon={tone === 'warning' ? WarningIcon : BoardIcon}
              tone={tone === 'warning' ? 'danger' : 'primary'}
            />
          </span>
        )}
        <h2 className="text-heading-panel" id={titleId}>
          {title}
        </h2>
      </header>
      <div className="ds-modal__body text-body-default">{children}</div>
      {actions && !isProgress && (
        <footer className="ds-modal__footer">{actions}</footer>
      )}
    </dialog>
  )
}
