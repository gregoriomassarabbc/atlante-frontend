import { describe, expect, it, vi } from 'vitest'
import {
  createFileSelectionReader,
  isCurrentFileRead,
  readSelectedFile,
  resetFileInput,
} from './fileAdapter'
import { createImmutableBytes } from './types'

it('ignores a late read after a newer file replaces it', async () => {
  const reader = createFileSelectionReader()
  let finishOld!: (bytes: ArrayBuffer) => void
  const oldRead = reader.read({
    name: 'old.json',
    size: 1,
    arrayBuffer: () =>
      new Promise((resolve) => {
        finishOld = resolve
      }),
  })
  const replacement = await reader.read({
    name: 'new.json',
    size: 1,
    arrayBuffer: () => Promise.resolve(new Uint8Array([2]).buffer),
  })
  finishOld(new Uint8Array([1]).buffer)

  expect(replacement).toMatchObject({
    type: 'read',
    payload: { name: 'new.json' },
  })
  expect(await oldRead).toEqual({ type: 'stale' })
})

it('preserves an in-progress selection when the picker is cancelled', async () => {
  const reader = createFileSelectionReader()
  let finish!: (bytes: ArrayBuffer) => void
  const read = reader.read({
    name: 'board.json',
    size: 1,
    arrayBuffer: () =>
      new Promise((resolve) => {
        finish = resolve
      }),
  })
  expect(await reader.read(null)).toEqual({ type: 'cancelled' })
  finish(new Uint8Array([1]).buffer)
  expect(await read).toMatchObject({
    type: 'read',
    payload: { name: 'board.json' },
  })
})

it('ignores a read finishing after dismissal', async () => {
  const reader = createFileSelectionReader()
  let finish!: (bytes: ArrayBuffer) => void
  const read = reader.read({
    name: 'board.json',
    size: 1,
    arrayBuffer: () =>
      new Promise((resolve) => {
        finish = resolve
      }),
  })
  reader.dismiss()
  finish(new Uint8Array([1]).buffer)
  expect(await read).toEqual({ type: 'stale' })
})

describe('readSelectedFile', () => {
  it('accepts the inclusive shared file limit and a readable empty file', async () => {
    const atLimit = {
      name: 'board.json',
      size: 5_242_880,
      arrayBuffer: vi.fn().mockResolvedValue(new ArrayBuffer(5_242_880)),
    }
    const empty = {
      name: 'empty.bin',
      size: 0,
      arrayBuffer: vi.fn().mockResolvedValue(new ArrayBuffer(0)),
    }

    expect(await readSelectedFile(atLimit)).toMatchObject({ type: 'read' })
    expect(await readSelectedFile(empty)).toMatchObject({ type: 'read' })
  })

  it('rejects one byte over the limit without reading bytes', async () => {
    const file = {
      name: 'board.json',
      size: 5_242_881,
      arrayBuffer: vi.fn(),
    }

    expect(await readSelectedFile(file)).toMatchObject({ type: 'oversized' })
    expect(file.arrayBuffer).not.toHaveBeenCalled()
  })

  it('returns a safe read-failure result', async () => {
    const file = {
      name: 'board.json',
      size: 10,
      arrayBuffer: vi.fn().mockRejectedValue(new Error('secret detail')),
    }

    expect(await readSelectedFile(file)).toMatchObject({ type: 'readFailure' })
  })

  it('preserves exact bytes and unknown media without MIME rejection', async () => {
    const buffer = new Uint8Array([0, 255, 128]).buffer
    const file = {
      name: 'board.unknown-extension',
      size: 3,
      arrayBuffer: vi.fn().mockResolvedValue(buffer),
    }

    const result = await readSelectedFile(file)
    expect(result.type).toBe('read')
    if (result.type === 'read') {
      expect(result.payload.name).toBe('board.unknown-extension')
      expect(Array.from(result.payload.bytes.copy())).toEqual([0, 255, 128])
    }
  })
})

it('resets a native file input so the same file can be selected again', () => {
  const input = { value: 'C:\\fakepath\\board.json' }
  resetFileInput(input as HTMLInputElement)
  expect(input.value).toBe('')
})

it('rejects stale file reads after replacement or dismissal', () => {
  expect(
    isCurrentFileRead(
      {
        type: 'read',
        payload: {
          name: 'old.json',
          bytes: createImmutableBytes(new Uint8Array([1])),
        },
        generation: 1,
      },
      2,
    ),
  ).toBe(false)
  expect(
    isCurrentFileRead(
      {
        type: 'read',
        payload: {
          name: 'current.json',
          bytes: createImmutableBytes(new Uint8Array([2])),
        },
        generation: 2,
      },
      2,
    ),
  ).toBe(true)
})
