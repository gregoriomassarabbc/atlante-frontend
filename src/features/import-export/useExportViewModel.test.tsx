import { act, renderHook } from '@testing-library/react'
import { expect, it, vi } from 'vitest'
import { createImmutableBytes } from './types'
import { useExportViewModel } from './useExportViewModel'

it('retries delivery with the acquired snapshot without acquiring again', async () => {
  const bytes = createImmutableBytes(new Uint8Array([0, 255, 7]))
  let finishExport!: (value: {
    type: 'exported'
    bytes: typeof bytes
    filename: string
  }) => void
  const repository = {
    exportBoard: vi.fn(
      () =>
        new Promise<{
          type: 'exported'
          bytes: typeof bytes
          filename: string
        }>((resolve) => {
          finishExport = resolve
        }),
    ),
  }
  const download = {
    deliver: vi
      .fn()
      .mockResolvedValueOnce({ type: 'deliveryFailure' })
      .mockResolvedValueOnce({ type: 'delivered' }),
  }
  const { result } = renderHook(() =>
    useExportViewModel({ boardId: 'board-1', repository, download }),
  )

  let start!: Promise<void>
  act(() => {
    start = result.current.start()
  })
  expect(result.current.state.phase).toBe('acquiring')
  await act(async () => {
    finishExport({ type: 'exported', bytes, filename: 'board.json' })
    await start
  })
  expect(result.current.state.phase).toBe('deliveryFailure')
  await act(async () => {
    await result.current.retryDelivery()
  })

  expect(repository.exportBoard).toHaveBeenCalledOnce()
  expect(download.deliver).toHaveBeenCalledTimes(2)
  expect(download.deliver).toHaveBeenNthCalledWith(1, {
    bytes,
    filename: 'board.json',
  })
  expect(download.deliver).toHaveBeenNthCalledWith(2, {
    bytes,
    filename: 'board.json',
  })
  expect(result.current.state.phase).toBe('delivered')
  expect(result.current.state.bytes).toBeUndefined()
})

it('drops a failed delivery snapshot on dismissal', async () => {
  const repository = {
    exportBoard: vi.fn().mockResolvedValue({
      type: 'exported',
      bytes: createImmutableBytes(new Uint8Array([1])),
      filename: 'board.json',
    }),
  }
  const download = {
    deliver: vi.fn().mockResolvedValue({ type: 'deliveryFailure' }),
    dispose: vi.fn().mockResolvedValue(undefined),
  }
  const { result } = renderHook(() =>
    useExportViewModel({ boardId: 'board-1', repository, download }),
  )
  await act(async () => {
    await result.current.start()
  })
  act(() => result.current.dismiss())
  await act(async () => {
    await result.current.retryDelivery()
  })

  expect(result.current.state.phase).toBe('idle')
  expect(result.current.state.bytes).toBeUndefined()
  expect(download.deliver).toHaveBeenCalledOnce()
  expect(download.dispose).toHaveBeenCalledOnce()
})

it('does not deliver an acquisition that settles after unmount', async () => {
  let finishExport!: (value: {
    type: 'exported'
    bytes: ReturnType<typeof createImmutableBytes>
    filename: string
  }) => void
  const repository = {
    exportBoard: vi.fn(
      () =>
        new Promise<{
          type: 'exported'
          bytes: ReturnType<typeof createImmutableBytes>
          filename: string
        }>((resolve) => {
          finishExport = resolve
        }),
    ),
  }
  const download = { deliver: vi.fn().mockResolvedValue({ type: 'delivered' }) }
  const { result, unmount } = renderHook(() =>
    useExportViewModel({ boardId: 'board-1', repository, download }),
  )
  let start!: Promise<void>
  act(() => {
    start = result.current.start()
  })
  unmount()
  await act(async () => {
    finishExport({
      type: 'exported',
      bytes: createImmutableBytes(new Uint8Array([1])),
      filename: 'board.json',
    })
    await start
  })
  expect(download.deliver).not.toHaveBeenCalled()
})

it('guards repeated acquisition and retains a safe failure state', async () => {
  let finishExport!: (value: {
    type: 'failure'
    category: 'acquisition'
  }) => void
  const repository = {
    exportBoard: vi.fn(
      () =>
        new Promise<{
          type: 'failure'
          category: 'acquisition'
        }>((resolve) => {
          finishExport = resolve
        }),
    ),
  }
  const download = { deliver: vi.fn() }
  const { result } = renderHook(() =>
    useExportViewModel({ boardId: 'board-1', repository, download }),
  )
  let start!: Promise<void>
  act(() => {
    start = result.current.start()
    void result.current.start()
    result.current.dismiss()
  })
  expect(result.current.state.phase).toBe('acquiring')
  expect(repository.exportBoard).toHaveBeenCalledOnce()
  await act(async () => {
    finishExport({ type: 'failure', category: 'acquisition' })
    await start
  })
  expect(result.current.state.phase).toBe('acquisitionFailure')
  expect(download.deliver).not.toHaveBeenCalled()
})

it('keeps delivery pending and blocks dismissal until browser handoff settles', async () => {
  let finishDelivery!: (value: { type: 'delivered' }) => void
  const repository = {
    exportBoard: vi.fn().mockResolvedValue({
      type: 'exported',
      bytes: createImmutableBytes(new Uint8Array([1])),
      filename: 'board.json',
    }),
  }
  const download = {
    deliver: vi.fn(
      () =>
        new Promise<{ type: 'delivered' }>((resolve) => {
          finishDelivery = resolve
        }),
    ),
  }
  const { result } = renderHook(() =>
    useExportViewModel({ boardId: 'board-1', repository, download }),
  )
  let start!: Promise<void>
  await act(async () => {
    start = result.current.start()
    await Promise.resolve()
  })
  expect(result.current.state.phase).toBe('delivering')
  act(() => result.current.dismiss())
  expect(result.current.state.phase).toBe('delivering')
  await act(async () => {
    finishDelivery({ type: 'delivered' })
    await start
  })
  expect(result.current.state.phase).toBe('delivered')
})
