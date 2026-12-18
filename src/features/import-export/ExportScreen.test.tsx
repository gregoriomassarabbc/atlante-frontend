import { act, cleanup, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { useState } from 'react'
import { afterEach, beforeEach, expect, it, vi } from 'vitest'
import { renderWithI18n } from '../../core/i18n/testing/renderWithI18n'
import { ExportRoot } from './ExportScreen'
import { createImmutableBytes } from './types'

const dialogMethods = Object.getOwnPropertyDescriptors(
  HTMLDialogElement.prototype,
)

beforeEach(() => {
  vi.spyOn(window, 'matchMedia').mockReturnValue({
    matches: true,
    addEventListener: vi.fn(),
    removeEventListener: vi.fn(),
  } as unknown as MediaQueryList)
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

it('shows the supplied summary and retries delivery without reacquiring bytes', async () => {
  const bytes = createImmutableBytes(new Uint8Array([0, 255]))
  const repository = {
    exportBoard: vi
      .fn()
      .mockResolvedValue({ type: 'exported', bytes, filename: 'board.json' }),
  }
  const download = {
    deliver: vi
      .fn()
      .mockResolvedValueOnce({ type: 'deliveryFailure' })
      .mockResolvedValueOnce({ type: 'delivered' }),
  }
  const user = userEvent.setup()
  const onDismiss = vi.fn()
  await renderWithI18n(
    <ExportRoot
      boardId="board-1"
      summary={{
        name: 'Board name',
        columnCount: 3,
        cardCount: 1007,
        labelCount: 4,
      }}
      repository={repository}
      download={download}
      onDismiss={onDismiss}
    />,
  )
  expect(screen.getByText('Board name')).toBeTruthy()
  expect(screen.getByText('Board name / export')).toBeTruthy()
  expect(screen.getByText(/3 columns/).textContent).toContain('1,007 cards')
  expect(screen.getByText(/3 columns/).textContent).toContain('4 labels')
  expect(repository.exportBoard).not.toHaveBeenCalled()
  await user.click(screen.getByRole('button', { name: 'Prepare export' }))
  await user.click(screen.getByRole('button', { name: 'Retry download' }))
  expect(repository.exportBoard).toHaveBeenCalledOnce()
  expect(download.deliver).toHaveBeenCalledTimes(2)
  expect(download.deliver).toHaveBeenLastCalledWith({
    bytes,
    filename: 'board.json',
  })
  expect(screen.getByRole('status').textContent).not.toMatch(/saved/i)
  expect(onDismiss).not.toHaveBeenCalled()
  await user.click(screen.getByRole('button', { name: 'Done' }))
  expect(onDismiss).toHaveBeenCalledOnce()
})

it('blocks dismissal while export acquisition is pending', async () => {
  let finish!: (value: { type: 'failure'; category: 'acquisition' }) => void
  const repository = {
    exportBoard: vi.fn(
      () =>
        new Promise<{ type: 'failure'; category: 'acquisition' }>((resolve) => {
          finish = resolve
        }),
    ),
  }
  const onDismiss = vi.fn()
  const user = userEvent.setup()
  await renderWithI18n(
    <ExportRoot
      boardId="board-1"
      summary={{ name: 'Board', columnCount: 0, cardCount: 0, labelCount: 0 }}
      repository={repository}
      download={{ deliver: vi.fn() }}
      onDismiss={onDismiss}
    />,
  )
  await user.click(screen.getByRole('button', { name: 'Prepare export' }))
  expect(screen.getByRole('status').textContent).toContain('Preparing')
  expect(
    screen.getByRole('dialog', { name: 'Take the whole board with you.' }),
  ).toBeTruthy()
  expect(screen.getByRole('status').textContent).toContain(
    'filters do not limit the export',
  )
  expect(screen.queryByRole('button', { name: 'Cancel' })).toBeNull()
  await user.keyboard('{Escape}')
  expect(onDismiss).not.toHaveBeenCalled()
  expect(repository.exportBoard).toHaveBeenCalledOnce()
  await act(async () => finish({ type: 'failure', category: 'acquisition' }))
  expect(screen.getByRole('alert').textContent).toContain(
    "couldn't be prepared",
  )
})

it('returns focus to the trigger when export is dismissed by keyboard', async () => {
  const repository = { exportBoard: vi.fn() }
  const download = { deliver: vi.fn() }
  function Host() {
    const [open, setOpen] = useState(false)
    return (
      <>
        <button onClick={() => setOpen(true)}>Open export</button>
        {open && (
          <ExportRoot
            boardId="board-1"
            summary={{
              name: 'Board',
              columnCount: 0,
              cardCount: 0,
              labelCount: 0,
            }}
            repository={repository}
            download={download}
            onDismiss={() => setOpen(false)}
          />
        )}
      </>
    )
  }
  const user = userEvent.setup()
  await renderWithI18n(<Host />)
  const trigger = screen.getByRole('button', { name: 'Open export' })
  await user.click(trigger)
  await user.keyboard('{Escape}')
  expect(screen.queryByRole('dialog')).toBeNull()
  expect(document.activeElement).toBe(trigger)
  expect(repository.exportBoard).not.toHaveBeenCalled()
})
