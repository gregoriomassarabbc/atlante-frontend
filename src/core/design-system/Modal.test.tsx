import { StrictMode, useState } from 'react'
import { act, cleanup, render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterEach, beforeEach, expect, it, vi } from 'vitest'
import { Button } from './Button'
import { Modal } from './Modal'

let wide = false
let media: MediaQueryList
const dialogMethods = Object.getOwnPropertyDescriptors(
  HTMLDialogElement.prototype,
)
beforeEach(() => {
  wide = false
  media = Object.assign(new EventTarget(), {
    media: '(min-width: 780px)',
    matches: false,
    onchange: null,
    addListener() {},
    removeListener() {},
  }) as MediaQueryList
  Object.defineProperty(media, 'matches', { get: () => wide })
  vi.spyOn(window, 'matchMedia').mockReturnValue(media)
  vi.spyOn(HTMLElement.prototype, 'getClientRects').mockImplementation(() => {
    const rect = new DOMRect(0, 0, 100, 20)
    return Object.assign([rect], { item: () => rect })
  })
  Object.defineProperties(HTMLDialogElement.prototype, {
    showModal: {
      configurable: true,
      value() {
        this.open = true
      },
    },
    close: {
      configurable: true,
      value() {
        this.open = false
        queueMicrotask(() => this.dispatchEvent(new Event('close')))
      },
    },
  })
})
afterEach(() => {
  cleanup()
  vi.restoreAllMocks()
  for (const name of ['showModal', 'close']) {
    const descriptor = dialogMethods[name]
    if (descriptor)
      Object.defineProperty(HTMLDialogElement.prototype, name, descriptor)
    else Reflect.deleteProperty(HTMLDialogElement.prototype, name)
  }
})

it('does not treat StrictMode effect cleanup as a user closing a newly mounted dialog', async () => {
  const user = userEvent.setup()
  function ConditionalExample() {
    const [open, setOpen] = useState(false)
    return (
      <>
        <Button onClick={() => setOpen(true)}>Open conditional dialog</Button>
        {open && (
          <Modal
            kind="dialog"
            layout="centered"
            tone="neutral"
            open
            onOpenChange={setOpen}
            title="Conditional dialog"
            kicker="Example"
            closeLabel="Close"
          >
            Content
          </Modal>
        )}
      </>
    )
  }
  render(
    <StrictMode>
      <ConditionalExample />
    </StrictMode>,
  )
  await user.click(
    screen.getByRole('button', { name: 'Open conditional dialog' }),
  )
  expect(
    screen.getByRole('dialog', { name: 'Conditional dialog' }),
  ).toBeTruthy()
})

function Example({
  progress = false,
  bottomSheet = false,
  finished = false,
}: {
  progress?: boolean
  bottomSheet?: boolean
  finished?: boolean
}) {
  const [open, setOpen] = useState(false)
  return (
    <>
      <Button onClick={() => setOpen(true)}>Open overlay</Button>
      <Button>Behind overlay</Button>
      <Modal
        {...(bottomSheet
          ? ({ kind: 'sheet', layout: 'bottom' } as const)
          : ({
              kind: 'dialog',
              layout: 'centered',
              tone: 'warning',
              isProgress: progress,
            } as const))}
        open={open && !finished}
        onOpenChange={setOpen}
        kicker="Example"
        title="Overlay title"
        closeLabel="Close overlay"
        actions={
          !progress && (
            <>
              <Button disabled>Unavailable</Button>
              <Button onClick={() => setOpen(false)}>Continue</Button>
            </>
          )
        }
      >
        {progress ? (
          'Working'
        ) : (
          <>
            <input aria-label="Overlay input" />
            <button hidden>Hidden action</button>
          </>
        )}
      </Modal>
    </>
  )
}

it('contains keyboard focus, wraps both ways, and restores the trigger on Escape', async () => {
  const user = userEvent.setup()
  render(<Example />)
  const trigger = screen.getByRole('button', { name: 'Open overlay' })
  await user.click(trigger)
  const modal = screen.getByRole('dialog', { name: 'Overlay title' })
  const close = within(modal).getByRole('button', { name: 'Close overlay' })
  expect(document.activeElement).toBe(close)
  await user.tab({ shift: true })
  expect(document.activeElement).toBe(
    within(modal).getByRole('button', { name: 'Continue' }),
  )
  await user.tab()
  expect(document.activeElement).toBe(close)
  await user.tab()
  expect(document.activeElement).toBe(within(modal).getByRole('textbox'))
  await user.keyboard('{Escape}')
  expect(screen.queryByRole('dialog')).toBeNull()
  expect(document.activeElement).toBe(trigger)
})

it('dismisses outside clicks but does not dismiss a drag that began inside the sheet', async () => {
  const user = userEvent.setup()
  render(<Example bottomSheet />)
  await user.click(screen.getByRole('button', { name: 'Open overlay' }))
  const modal = screen.getByRole('dialog')
  await user.pointer([
    {
      target: within(modal).getByRole('textbox'),
      coords: { clientX: 20, clientY: 20 },
      keys: '[MouseLeft>]',
    },
    {
      target: modal,
      coords: { clientX: -10, clientY: -10 },
      keys: '[/MouseLeft]',
    },
  ])
  expect(screen.getByRole('dialog')).toBe(modal)
  await user.pointer([
    {
      target: modal,
      coords: { clientX: -10, clientY: -10 },
      keys: '[MouseLeft>]',
    },
    {
      target: modal,
      coords: { clientX: -10, clientY: -10 },
      keys: '[/MouseLeft]',
    },
  ])
  expect(screen.queryByRole('dialog')).toBeNull()
  expect(document.activeElement).toBe(
    screen.getByRole('button', { name: 'Open overlay' }),
  )
})

it('keeps Progress modal without close controls until its caller ends progress', async () => {
  const user = userEvent.setup()
  const { rerender } = render(<Example progress />)
  await user.click(screen.getByRole('button', { name: 'Open overlay' }))
  const modal = screen.getByRole('dialog')
  expect(within(modal).queryByRole('button')).toBeNull()
  await user.keyboard('{Escape}{Tab}')
  expect(document.activeElement).toBe(modal)
  await user.pointer([
    {
      target: modal,
      coords: { clientX: -10, clientY: -10 },
      keys: '[MouseLeft>]',
    },
    {
      target: modal,
      coords: { clientX: -10, clientY: -10 },
      keys: '[/MouseLeft]',
    },
  ])
  expect(screen.getByRole('dialog')).toBe(modal)
  rerender(<Example progress finished />)
  expect(screen.queryByRole('dialog')).toBeNull()
  expect(document.activeElement).toBe(
    screen.getByRole('button', { name: 'Open overlay' }),
  )
})

it('suppresses bottom sheets outside phone mode and closes one when crossing 780px', async () => {
  const user = userEvent.setup()
  wide = true
  render(<Example bottomSheet />)
  await user.click(screen.getByRole('button', { name: 'Open overlay' }))
  expect(screen.queryByRole('dialog')).toBeNull()
  act(() => {
    wide = false
    media.dispatchEvent(new Event('change'))
  })
  await user.click(screen.getByRole('button', { name: 'Open overlay' }))
  expect(screen.getByRole('dialog')).toBeTruthy()
  act(() => {
    wide = true
    media.dispatchEvent(new Event('change'))
  })
  expect(screen.queryByRole('dialog')).toBeNull()
  expect(document.activeElement).toBe(
    screen.getByRole('button', { name: 'Open overlay' }),
  )
})
