import { act, renderHook } from '@testing-library/react'
import { expect, it, vi } from 'vitest'
import { createFileSelectionReader } from './fileAdapter'
import type { ImportOutcome, SelectedFilePayload } from './types'
import { useImportViewModel } from './useImportViewModel'

const file = {
  name: 'board.json',
  size: 2,
  arrayBuffer: async () => new Uint8Array([0, 255]).buffer,
}

it('requires confirmation and guards repeated actions in the same tick', async () => {
  let settle!: (outcome: ImportOutcome) => void
  const repository = {
    importBoard: vi.fn(
      (_file: SelectedFilePayload, _alternateKey?: string) =>
        new Promise<ImportOutcome>((resolve) => {
          settle = resolve
        }),
    ),
    reloadAndReviewForUnknownOutcome: vi.fn(),
  }
  const files = createFileSelectionReader()
  const { result } = renderHook(() =>
    useImportViewModel({
      repository,
      files,
      onImported: vi.fn(),
      onDismiss: vi.fn(),
    }),
  )
  await act(async () => {
    await result.current.onAction({ type: 'fileSelected', file })
  })
  expect(result.current.state.phase).toBe('selected')
  expect(repository.importBoard).not.toHaveBeenCalled()
  let first!: Promise<void>
  act(() => {
    first = result.current.onAction({ type: 'confirm' })
    void result.current.onAction({ type: 'confirm' })
    void result.current.onAction({ type: 'dismiss' })
  })
  expect(result.current.state.phase).toBe('importing')
  expect(repository.importBoard).toHaveBeenCalledOnce()
  expect(repository.importBoard.mock.calls[0]?.[1]).toBeUndefined()
  await act(async () => {
    settle({ type: 'definitiveFailure', category: 'server' })
    await first
  })
  expect(result.current.state.phase).toBe('definitiveFailure')
})

it('does not retry an uncertain import without a successful reload and explicit acknowledgment', async () => {
  let finishReload!: () => void
  const repository = {
    importBoard: vi.fn().mockResolvedValue({ type: 'unknown' }),
    reloadAndReviewForUnknownOutcome: vi.fn(
      () =>
        new Promise<void>((resolve) => {
          finishReload = resolve
        }),
    ),
  }
  const files = createFileSelectionReader()
  const { result } = renderHook(() =>
    useImportViewModel({
      repository,
      files,
      onImported: vi.fn(),
      onDismiss: vi.fn(),
    }),
  )
  await act(async () => {
    await result.current.onAction({ type: 'fileSelected', file })
  })
  await act(async () => {
    await result.current.onAction({ type: 'confirm' })
  })
  expect(result.current.state.phase).toBe('unknownRecovery')
  let reload!: Promise<void>
  act(() => {
    reload = result.current.onAction({ type: 'reloadRequested' })
  })
  await act(async () => {
    await result.current.onAction({ type: 'confirm' })
  })
  await act(async () => {
    finishReload()
    await reload
  })
  await act(async () => {
    await result.current.onAction({ type: 'confirm' })
  })
  expect(repository.importBoard).toHaveBeenCalledOnce()
  await act(async () => {
    await result.current.onAction({ type: 'inspectionAcknowledged' })
  })
  expect(repository.importBoard).toHaveBeenCalledOnce()
  await act(async () => {
    await result.current.onAction({ type: 'confirm' })
  })
  expect(repository.importBoard).toHaveBeenCalledTimes(2)
})

it('allows a new recovery after dismissal without accepting the old reload result', async () => {
  let finishOld!: () => void
  let finishNew!: () => void
  const repository = {
    importBoard: vi.fn().mockResolvedValue({ type: 'unknown' }),
    reloadAndReviewForUnknownOutcome: vi
      .fn()
      .mockImplementationOnce(
        () =>
          new Promise<void>((resolve) => {
            finishOld = resolve
          }),
      )
      .mockImplementationOnce(
        () =>
          new Promise<void>((resolve) => {
            finishNew = resolve
          }),
      ),
  }
  const files = createFileSelectionReader()
  const { result } = renderHook(() =>
    useImportViewModel({
      repository,
      files,
      onImported: vi.fn(),
      onDismiss: vi.fn(),
    }),
  )
  await act(async () => {
    await result.current.onAction({ type: 'fileSelected', file })
  })
  await act(async () => {
    await result.current.onAction({ type: 'confirm' })
  })
  let oldReload!: Promise<void>
  act(() => {
    oldReload = result.current.onAction({ type: 'reloadRequested' })
  })
  await act(async () => {
    await result.current.onAction({ type: 'dismiss' })
  })
  await act(async () => {
    await result.current.onAction({ type: 'fileSelected', file })
  })
  await act(async () => {
    await result.current.onAction({ type: 'confirm' })
  })
  let newReload!: Promise<void>
  act(() => {
    newReload = result.current.onAction({ type: 'reloadRequested' })
  })
  expect(repository.reloadAndReviewForUnknownOutcome).toHaveBeenCalledTimes(2)
  await act(async () => {
    finishOld()
    await oldReload
  })
  await act(async () => {
    await result.current.onAction({ type: 'inspectionAcknowledged' })
  })
  await act(async () => {
    await result.current.onAction({ type: 'confirm' })
  })
  expect(repository.importBoard).toHaveBeenCalledTimes(2)
  await act(async () => {
    finishNew()
    await newReload
  })
  await act(async () => {
    await result.current.onAction({ type: 'inspectionAcknowledged' })
  })
  await act(async () => {
    await result.current.onAction({ type: 'confirm' })
  })
  expect(repository.importBoard).toHaveBeenCalledTimes(3)
})

it('requires a usable replacement after an oversized file is selected', async () => {
  const repository = {
    importBoard: vi.fn(),
    reloadAndReviewForUnknownOutcome: vi.fn(),
  }
  const files = createFileSelectionReader()
  const { result } = renderHook(() =>
    useImportViewModel({
      repository,
      files,
      onImported: vi.fn(),
      onDismiss: vi.fn(),
    }),
  )
  await act(async () => {
    await result.current.onAction({ type: 'fileSelected', file })
  })
  await act(async () => {
    await result.current.onAction({
      type: 'fileSelected',
      file: {
        name: 'large',
        size: 5_242_881,
        arrayBuffer: async () => new ArrayBuffer(0),
      },
    })
  })
  expect(result.current.state.fileError).toBe('oversized')
  await act(async () => {
    await result.current.onAction({ type: 'confirm' })
  })
  expect(repository.importBoard).not.toHaveBeenCalled()
})

it('cannot import the previous file while its replacement is being read', async () => {
  let finishRead!: (value: ArrayBuffer) => void
  const repository = {
    importBoard: vi.fn().mockResolvedValue({ type: 'unknown' }),
    reloadAndReviewForUnknownOutcome: vi.fn(),
  }
  const files = createFileSelectionReader()
  const { result } = renderHook(() =>
    useImportViewModel({
      repository,
      files,
      onImported: vi.fn(),
      onDismiss: vi.fn(),
    }),
  )
  await act(async () => {
    await result.current.onAction({ type: 'fileSelected', file })
  })
  let read!: Promise<void>
  act(() => {
    read = result.current.onAction({
      type: 'fileSelected',
      file: {
        name: 'replacement',
        size: 1,
        arrayBuffer: () =>
          new Promise((resolve) => {
            finishRead = resolve
          }),
      },
    })
  })
  await act(async () => {
    await result.current.onAction({ type: 'confirm' })
  })
  expect(repository.importBoard).not.toHaveBeenCalled()
  await act(async () => {
    finishRead(new Uint8Array([5]).buffer)
    await read
  })
  expect(result.current.state.file?.name).toBe('replacement')
})

it('does not reopen a completed import if the host success callback throws', async () => {
  const board = {
    id: 'board-1',
    ownerId: 'owner-1',
    name: 'Board',
    key: 'AB',
    createdAt: '2026-01-01T00:00:00Z',
    updatedAt: '2026-01-01T00:00:00Z',
  }
  const repository = {
    importBoard: vi.fn().mockResolvedValue({ type: 'imported', board }),
    reloadAndReviewForUnknownOutcome: vi.fn(),
  }
  const onImported = vi.fn(() => {
    throw new Error('host navigation failed')
  })

  const files = createFileSelectionReader()
  const { result } = renderHook(() =>
    useImportViewModel({ repository, files, onImported, onDismiss: vi.fn() }),
  )

  await act(async () => {
    await result.current.onAction({ type: 'fileSelected', file })
  })
  await act(async () => {
    await expect(result.current.onAction({ type: 'confirm' })).rejects.toThrow(
      'host navigation failed',
    )
  })
  expect(result.current.state.phase).toBe('success')
  await act(async () => {
    await result.current.onAction({ type: 'fileSelected', file })
  })
  await act(async () => {
    await result.current.onAction({ type: 'confirm' })
  })
  expect(repository.importBoard).toHaveBeenCalledOnce()
  expect(onImported).toHaveBeenCalledOnce()
  expect(onImported).toHaveBeenCalledWith(board)
})

it('hands the imported board to the host once after successful confirmation', async () => {
  const board = {
    id: 'board-1',
    ownerId: 'owner-1',
    name: 'Board',
    key: 'AB',
    createdAt: '2026-01-01T00:00:00Z',
    updatedAt: '2026-01-01T00:00:00Z',
  }
  const repository = {
    importBoard: vi.fn().mockResolvedValue({ type: 'imported', board }),
    reloadAndReviewForUnknownOutcome: vi.fn(),
  }
  const onImported = vi.fn()
  const files = createFileSelectionReader()
  const { result } = renderHook(() =>
    useImportViewModel({ repository, files, onImported, onDismiss: vi.fn() }),
  )
  await act(async () => {
    await result.current.onAction({ type: 'fileSelected', file })
    await result.current.onAction({ type: 'confirm' })
    await result.current.onAction({ type: 'confirm' })
  })
  expect(onImported).toHaveBeenCalledOnce()
  expect(onImported).toHaveBeenCalledWith(board)
})

it('ignores a successful response after the host unmounts the flow', async () => {
  let settle!: (outcome: ImportOutcome) => void
  const repository = {
    importBoard: vi.fn(
      () =>
        new Promise<ImportOutcome>((resolve) => {
          settle = resolve
        }),
    ),
    reloadAndReviewForUnknownOutcome: vi.fn(),
  }
  const onImported = vi.fn()
  const files = createFileSelectionReader()
  const { result, unmount } = renderHook(() =>
    useImportViewModel({ repository, files, onImported, onDismiss: vi.fn() }),
  )
  await act(async () => {
    await result.current.onAction({ type: 'fileSelected', file })
  })
  let operation!: Promise<void>
  act(() => {
    operation = result.current.onAction({ type: 'confirm' })
  })
  unmount()
  await act(async () => {
    settle({
      type: 'imported',
      board: {
        id: 'board-1',
        ownerId: 'owner-1',
        name: 'Board',
        key: 'AB',
        createdAt: '2026-01-01T00:00:00Z',
        updatedAt: '2026-01-01T00:00:00Z',
      },
    })
    await operation
  })
  expect(onImported).not.toHaveBeenCalled()
})
