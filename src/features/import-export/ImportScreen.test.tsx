import { act, cleanup, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { StrictMode, useState } from 'react'
import { afterEach, beforeEach, expect, it, vi } from 'vitest'
import { renderWithI18n } from '../../core/i18n/testing/renderWithI18n'
import { ImportRoot } from './ImportScreen'
import { createImmutableBytes } from './types'

const dialogMethods = Object.getOwnPropertyDescriptors(
  HTMLDialogElement.prototype,
)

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

it('selects one file and imports only after explicit confirmation', async () => {
  const bytes = createImmutableBytes(new Uint8Array([1, 2]))
  const files = {
    read: vi.fn().mockResolvedValue({
      type: 'read',
      generation: 1,
      payload: { name: 'board.json', bytes },
    }),
    dismiss: vi.fn(),
  }
  const repository = {
    importBoard: vi.fn().mockResolvedValue({ type: 'unknown' }),
    reloadAndReviewForUnknownOutcome: vi.fn(),
  }
  const user = userEvent.setup()
  await renderWithI18n(
    <ImportRoot
      files={files}
      repository={repository}
      onImported={vi.fn()}
      onDismiss={vi.fn()}
    />,
  )

  const confirm = screen.getByRole('button', { name: 'Import board' })
  expect(
    screen.queryByRole('button', { name: /preview|match labels/i }),
  ).toBeNull()
  expect((confirm as HTMLButtonElement).disabled).toBe(true)
  await user.upload(
    screen.getByLabelText('Choose a board file'),
    new File(['{}'], 'board.json'),
  )
  expect(screen.getByText('board.json')).toBeTruthy()
  expect(repository.importBoard).not.toHaveBeenCalled()
  await user.click(confirm)
  expect(repository.importBoard).toHaveBeenCalledOnce()
  expect(repository.importBoard).toHaveBeenCalledWith(
    { name: 'board.json', bytes },
    undefined,
  )
})

it.each(['oversized', 'readFailure'] as const)(
  'requires a replacement after a local %s error',
  async (reason) => {
    const files = {
      read: vi
        .fn()
        .mockResolvedValueOnce({ type: reason, generation: 1 })
        .mockResolvedValueOnce({
          type: 'read',
          generation: 2,
          payload: {
            name: 'replacement.json',
            bytes: createImmutableBytes(new Uint8Array([1])),
          },
        }),
      dismiss: vi.fn(),
    }
    const repository = {
      importBoard: vi.fn(),
      reloadAndReviewForUnknownOutcome: vi.fn(),
    }
    const user = userEvent.setup()
    await renderWithI18n(
      <ImportRoot
        files={files}
        repository={repository}
        onImported={vi.fn()}
        onDismiss={vi.fn()}
      />,
    )
    await user.upload(
      screen.getByLabelText('Choose a board file'),
      new File(['x'], 'bad'),
    )
    const picker = screen.getByLabelText('Choose a board file')
    expect(picker.getAttribute('aria-describedby')).toBe(
      screen.getByRole('alert').id,
    )
    expect(
      (
        screen.getByRole('button', {
          name: 'Import board',
        }) as HTMLButtonElement
      ).disabled,
    ).toBe(true)
    expect(repository.importBoard).not.toHaveBeenCalled()
    await user.upload(picker, new File(['x'], 'replacement.json'))
    expect(
      (
        screen.getByRole('button', {
          name: 'Import board',
        }) as HTMLButtonElement
      ).disabled,
    ).toBe(false)
  },
)

it('allows choosing the same native file again', async () => {
  const files = {
    read: vi.fn().mockResolvedValue({
      type: 'read',
      generation: 1,
      payload: {
        name: 'board.json',
        bytes: createImmutableBytes(new Uint8Array([1])),
      },
    }),
    dismiss: vi.fn(),
  }
  const user = userEvent.setup()
  await renderWithI18n(
    <ImportRoot
      files={files}
      repository={{
        importBoard: vi.fn(),
        reloadAndReviewForUnknownOutcome: vi.fn(),
      }}
      onImported={vi.fn()}
      onDismiss={vi.fn()}
    />,
  )
  const file = new File(['x'], 'board.json')
  const picker = screen.getByLabelText('Choose a board file')
  await user.upload(picker, file)
  await user.upload(picker, file)
  expect(files.read).toHaveBeenCalledTimes(2)
})

it('blocks dismissal and shows progress while import is pending', async () => {
  const files = {
    read: vi.fn().mockResolvedValue({
      type: 'read',
      generation: 1,
      payload: {
        name: 'board.json',
        bytes: createImmutableBytes(new Uint8Array([1])),
      },
    }),
    dismiss: vi.fn(),
  }
  const repository = {
    importBoard: vi.fn(() => new Promise<never>(() => {})),
    reloadAndReviewForUnknownOutcome: vi.fn(),
  }
  const onDismiss = vi.fn()
  const user = userEvent.setup()
  await renderWithI18n(
    <StrictMode>
      <ImportRoot
        files={files}
        repository={repository}
        onImported={vi.fn()}
        onDismiss={onDismiss}
      />
    </StrictMode>,
  )
  await user.upload(
    screen.getByLabelText('Choose a board file'),
    new File(['x'], 'board.json'),
  )
  await user.click(screen.getByRole('button', { name: 'Import board' }))
  expect(screen.getByRole('status').textContent).toContain(
    'Importing your board',
  )
  expect(screen.queryByRole('button', { name: 'Cancel' })).toBeNull()
  expect(screen.queryByRole('button', { name: 'Close' })).toBeNull()
  await user.keyboard('{Escape}')
  const dialog = screen.getByRole('dialog')
  await user.pointer([
    {
      keys: '[MouseLeft>]',
      target: dialog,
      coords: { clientX: -10, clientY: -10 },
    },
    {
      keys: '[/MouseLeft]',
      target: dialog,
      coords: { clientX: -10, clientY: -10 },
    },
  ])
  expect(onDismiss).not.toHaveBeenCalled()
  expect(repository.importBoard).toHaveBeenCalledOnce()
})

it('clears an idle draft and restores focus to the trigger on dismissal', async () => {
  const files = {
    read: vi.fn().mockResolvedValue({
      type: 'read',
      generation: 1,
      payload: {
        name: 'board.json',
        bytes: createImmutableBytes(new Uint8Array([1])),
      },
    }),
    dismiss: vi.fn(),
  }
  const repository = {
    importBoard: vi.fn(),
    reloadAndReviewForUnknownOutcome: vi.fn(),
  }
  function Host() {
    const [open, setOpen] = useState(false)
    return (
      <>
        <button onClick={() => setOpen(true)}>Open import</button>
        {open && (
          <ImportRoot
            files={files}
            repository={repository}
            onImported={vi.fn()}
            onDismiss={() => setOpen(false)}
          />
        )}
      </>
    )
  }
  const user = userEvent.setup()
  await renderWithI18n(<Host />)
  const trigger = screen.getByRole('button', { name: 'Open import' })
  await user.click(trigger)
  await user.upload(
    screen.getByLabelText('Choose a board file'),
    new File(['x'], 'board.json'),
  )
  await user.click(screen.getByRole('button', { name: 'Cancel' }))
  expect(document.activeElement).toBe(trigger)
  await user.click(trigger)
  expect(screen.queryByText('board.json')).toBeNull()
  expect(
    (screen.getByRole('button', { name: 'Import board' }) as HTMLButtonElement)
      .disabled,
  ).toBe(true)
})

it('requires a replacement after the repository rejects a file', async () => {
  const files = {
    read: vi.fn().mockImplementation(async (file: File) => ({
      type: 'read',
      generation: 1,
      payload: {
        name: file.name,
        bytes: createImmutableBytes(new Uint8Array([1])),
      },
    })),
    dismiss: vi.fn(),
  }
  const repository = {
    importBoard: vi.fn().mockResolvedValue({
      type: 'definitiveFailure',
      category: 'invalidFile',
      code: 'internal backend detail',
    }),
    reloadAndReviewForUnknownOutcome: vi.fn(),
  }
  const user = userEvent.setup()
  await renderWithI18n(
    <ImportRoot
      files={files}
      repository={repository}
      onImported={vi.fn()}
      onDismiss={vi.fn()}
    />,
  )
  const picker = screen.getByLabelText('Choose a board file')
  await user.upload(picker, new File(['x'], 'bad.json'))
  await user.click(screen.getByRole('button', { name: 'Import board' }))
  expect(screen.getByRole('alert').textContent).not.toContain(
    'internal backend detail',
  )
  const invalidPicker = screen.getByLabelText('Choose a board file')
  expect(invalidPicker.getAttribute('aria-invalid')).toBe('true')
  expect(invalidPicker.getAttribute('aria-describedby')).toBe(
    screen.getByRole('alert').id,
  )
  expect(
    (screen.getByRole('button', { name: 'Import board' }) as HTMLButtonElement)
      .disabled,
  ).toBe(true)
  await user.upload(
    screen.getByLabelText('Choose a board file'),
    new File(['x'], 'replacement.json'),
  )
  expect(
    (screen.getByRole('button', { name: 'Import board' }) as HTMLButtonElement)
      .disabled,
  ).toBe(false)
})

it('asks for a valid alternate key only after a clash and retries the same bytes', async () => {
  const bytes = createImmutableBytes(new Uint8Array([0, 255]))
  const files = {
    read: vi.fn().mockResolvedValue({
      type: 'read',
      generation: 1,
      payload: { name: 'board.json', bytes },
    }),
    dismiss: vi.fn(),
  }
  const repository = {
    importBoard: vi
      .fn()
      .mockResolvedValueOnce({
        type: 'definitiveFailure',
        category: 'keyConflict',
      })
      .mockResolvedValueOnce({ type: 'unknown' }),
    reloadAndReviewForUnknownOutcome: vi.fn(),
  }
  const user = userEvent.setup()
  await renderWithI18n(
    <ImportRoot
      files={files}
      repository={repository}
      onImported={vi.fn()}
      onDismiss={vi.fn()}
    />,
  )
  expect(screen.queryByLabelText('Alternative board key')).toBeNull()
  await user.upload(
    screen.getByLabelText('Choose a board file'),
    new File(['x'], 'board.json'),
  )
  await user.click(screen.getByRole('button', { name: 'Import board' }))
  const key = screen.getByLabelText('Alternative board key')
  await user.type(key, 'a1')
  expect(key.getAttribute('aria-invalid')).toBe('true')
  expect(
    document.getElementById(key.getAttribute('aria-describedby') ?? ''),
  ).toBeTruthy()
  expect(
    (screen.getByRole('button', { name: 'Import board' }) as HTMLButtonElement)
      .disabled,
  ).toBe(true)
  await user.clear(key)
  await user.type(key, 'ab')
  await user.click(screen.getByRole('button', { name: 'Import board' }))
  expect(repository.importBoard).toHaveBeenLastCalledWith(
    { name: 'board.json', bytes },
    'AB',
  )
})

it('retains the draft and blocks retry when a recovery reload fails', async () => {
  let rejectReload!: (reason: Error) => void
  const files = {
    read: vi.fn().mockResolvedValue({
      type: 'read',
      generation: 1,
      payload: {
        name: 'board.json',
        bytes: createImmutableBytes(new Uint8Array([1])),
      },
    }),
    dismiss: vi.fn(),
  }
  const repository = {
    importBoard: vi.fn().mockResolvedValue({ type: 'unknown' }),
    reloadAndReviewForUnknownOutcome: vi.fn(
      () =>
        new Promise<void>((_resolve, reject) => {
          rejectReload = reject
        }),
    ),
  }
  const user = userEvent.setup()
  await renderWithI18n(
    <ImportRoot
      files={files}
      repository={repository}
      onImported={vi.fn()}
      onDismiss={vi.fn()}
    />,
  )
  await user.upload(
    screen.getByLabelText('Choose a board file'),
    new File(['x'], 'board.json'),
  )
  await user.click(screen.getByRole('button', { name: 'Import board' }))
  await user.click(screen.getByRole('button', { name: 'Reload boards' }))
  const confirm = screen.getByRole('button', {
    name: 'Import board',
  }) as HTMLButtonElement
  expect(confirm.disabled).toBe(true)
  expect(repository.importBoard).toHaveBeenCalledOnce()
  await act(async () => rejectReload(new Error('private detail')))
  expect(screen.getByRole('alert').textContent).not.toContain('private detail')
  expect(screen.getByText('board.json')).toBeTruthy()
  expect(confirm.disabled).toBe(true)
  expect(screen.queryByRole('checkbox')).toBeNull()
  expect(repository.importBoard).toHaveBeenCalledOnce()
})

it('requires a reload and explicit inspection before an uncertain import can be retried', async () => {
  const files = {
    read: vi.fn().mockResolvedValue({
      type: 'read',
      generation: 1,
      payload: {
        name: 'board.json',
        bytes: createImmutableBytes(new Uint8Array([1])),
      },
    }),
    dismiss: vi.fn(),
  }
  const repository = {
    importBoard: vi.fn().mockResolvedValue({ type: 'unknown' }),
    reloadAndReviewForUnknownOutcome: vi.fn().mockResolvedValue(undefined),
  }
  const user = userEvent.setup()
  await renderWithI18n(
    <ImportRoot
      files={files}
      repository={repository}
      onImported={vi.fn()}
      onDismiss={vi.fn()}
    />,
  )
  await user.upload(
    screen.getByLabelText('Choose a board file'),
    new File(['x'], 'board.json'),
  )
  await user.click(screen.getByRole('button', { name: 'Import board' }))
  const confirm = screen.getByRole('button', {
    name: 'Import board',
  }) as HTMLButtonElement
  expect(confirm.disabled).toBe(true)
  await user.click(screen.getByRole('button', { name: 'Reload boards' }))
  expect(confirm.disabled).toBe(true)
  expect(repository.importBoard).toHaveBeenCalledOnce()
  const acknowledgement = screen.getByRole('checkbox', {
    name: 'I inspected the board list and understand a retry may create a duplicate.',
  })
  await user.click(acknowledgement)
  expect(confirm.disabled).toBe(false)
  expect(repository.importBoard).toHaveBeenCalledOnce()
  await user.click(acknowledgement)
  expect(confirm.disabled).toBe(true)
  await user.click(acknowledgement)
  await user.click(confirm)
  expect(repository.importBoard).toHaveBeenCalledTimes(2)
})

it('uses a safe status fallback for an unrecognized definitive error', async () => {
  const files = {
    read: vi.fn().mockResolvedValue({
      type: 'read',
      generation: 1,
      payload: {
        name: 'board.json',
        bytes: createImmutableBytes(new Uint8Array([1])),
      },
    }),
    dismiss: vi.fn(),
  }
  const repository = {
    importBoard: vi.fn().mockResolvedValue({
      type: 'definitiveFailure',
      category: 'unknown',
      status: 403,
      code: 'sensitive backend detail',
    }),
    reloadAndReviewForUnknownOutcome: vi.fn(),
  }
  const user = userEvent.setup()
  await renderWithI18n(
    <ImportRoot
      files={files}
      repository={repository}
      onImported={vi.fn()}
      onDismiss={vi.fn()}
    />,
  )
  await user.upload(
    screen.getByLabelText('Choose a board file'),
    new File(['x'], 'board.json'),
  )
  await user.click(screen.getByRole('button', { name: 'Import board' }))
  const alert = screen.getByRole('alert')
  expect(alert.textContent).toContain('permission')
  expect(alert.textContent).not.toContain('sensitive backend detail')
})
