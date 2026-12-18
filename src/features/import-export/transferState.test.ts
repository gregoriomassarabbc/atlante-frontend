import { describe, expect, it } from 'vitest'
import {
  exportInitialState,
  exportReducer,
  importInitialState,
  importReducer,
} from './transferState'
import { createImmutableBytes } from './types'
import type { SelectedFilePayload } from './types'

const file: SelectedFilePayload = {
  name: 'board.json',
  bytes: createImmutableBytes(new Uint8Array([1, 2, 3])),
}

describe('importReducer', () => {
  it('does not allow reselection or confirmation to bypass unknown-outcome recovery', () => {
    let state = importReducer(importInitialState, { type: 'selected', file })
    state = importReducer(state, { type: 'confirmed', attemptId: 1 })
    state = importReducer(state, {
      type: 'settled',
      attemptId: 1,
      outcome: { type: 'unknown' },
    })
    state = importReducer(state, {
      type: 'selected',
      file: {
        name: 'replacement.json',
        bytes: createImmutableBytes(new Uint8Array([4])),
      },
    })
    state = importReducer(state, { type: 'confirmed', attemptId: 2 })

    expect(state.phase).toBe('unknownRecovery')
    expect(state.file?.name).toBe('replacement.json')
  })

  it('requires a current successful reload and acknowledgment before explicit retry', () => {
    let state = importReducer(importInitialState, { type: 'selected', file })
    state = importReducer(state, { type: 'confirmed', attemptId: 1 })
    state = importReducer(state, {
      type: 'settled',
      attemptId: 1,
      outcome: { type: 'unknown' },
    })
    state = importReducer(state, { type: 'unknownInspectionAcknowledged' })
    state = importReducer(state, { type: 'confirmed', attemptId: 2 })
    expect(state.phase).toBe('unknownRecovery')

    state = importReducer(state, {
      type: 'unknownReloadStarted',
      attemptId: 10,
    })
    state = importReducer(state, { type: 'unknownReloadFailed', attemptId: 10 })
    state = importReducer(state, { type: 'unknownInspectionAcknowledged' })
    state = importReducer(state, { type: 'confirmed', attemptId: 2 })
    expect(state.phase).toBe('unknownRecovery')

    state = importReducer(state, {
      type: 'unknownReloadStarted',
      attemptId: 11,
    })
    state = importReducer(state, {
      type: 'unknownReloadSucceeded',
      attemptId: 10,
    })
    state = importReducer(state, { type: 'unknownInspectionAcknowledged' })
    state = importReducer(state, { type: 'confirmed', attemptId: 2 })
    expect(state.phase).toBe('unknownRecovery')

    state = importReducer(state, {
      type: 'unknownReloadSucceeded',
      attemptId: 11,
    })
    state = importReducer(state, { type: 'confirmed', attemptId: 2 })
    expect(state.phase).toBe('unknownRecovery')
    state = importReducer(state, { type: 'unknownInspectionAcknowledged' })
    expect(state.phase).toBe('unknownRecovery')
    state = importReducer(state, { type: 'confirmed', attemptId: 2 })
    expect(state.phase).toBe('importing')
    state = importReducer(state, {
      type: 'settled',
      attemptId: 2,
      outcome: { type: 'unknown' },
    })
    state = importReducer(state, {
      type: 'unknownReloadStarted',
      attemptId: 12,
    })
    state = importReducer(state, {
      type: 'unknownReloadSucceeded',
      attemptId: 11,
    })
    state = importReducer(state, { type: 'unknownInspectionAcknowledged' })
    state = importReducer(state, { type: 'confirmed', attemptId: 3 })
    expect(state.phase).toBe('unknownRecovery')
  })

  it('requires a valid alternate key after a clash and retains the normalized draft', () => {
    let state = importReducer(importInitialState, { type: 'selected', file })
    state = importReducer(state, { type: 'confirmed', attemptId: 1 })
    state = importReducer(state, {
      type: 'settled',
      attemptId: 1,
      outcome: { type: 'definitiveFailure', category: 'keyConflict' },
    })
    state = importReducer(state, { type: 'alternateKeyChanged', value: 'A1' })
    state = importReducer(state, { type: 'confirmed', attemptId: 2 })
    expect(state.phase).toBe('clash')

    state = importReducer(state, { type: 'alternateKeyChanged', value: ' ab ' })
    state = importReducer(state, { type: 'confirmed', attemptId: 2 })
    expect(state.phase).toBe('importing')
    expect(state.alternateKey).toBe('AB')
    expect(state.file).toBe(file)
  })

  it('requires replacement after the repository rejects an invalid file', () => {
    let state = importReducer(importInitialState, { type: 'selected', file })
    state = importReducer(state, { type: 'confirmed', attemptId: 1 })
    state = importReducer(state, {
      type: 'settled',
      attemptId: 1,
      outcome: { type: 'definitiveFailure', category: 'invalidFile' },
    })
    state = importReducer(state, { type: 'confirmed', attemptId: 2 })
    expect(state.phase).toBe('definitiveFailure')
  })

  it('does not dismiss a pending import or accept a duplicate completion', () => {
    let state = importReducer(importInitialState, { type: 'selected', file })
    state = importReducer(state, { type: 'confirmed', attemptId: 1 })
    state = importReducer(state, { type: 'dismissed' })
    expect(state.phase).toBe('importing')
    state = importReducer(state, {
      type: 'settled',
      attemptId: 1,
      outcome: { type: 'definitiveFailure', category: 'server' },
    })
    state = importReducer(state, {
      type: 'settled',
      attemptId: 1,
      outcome: { type: 'unknown' },
    })
    expect(state.phase).toBe('definitiveFailure')
  })

  it('ignores a completion from an older attempt after a retry starts', () => {
    let state = importReducer(importInitialState, { type: 'selected', file })
    state = importReducer(state, { type: 'confirmed', attemptId: 1 })
    state = importReducer(state, {
      type: 'settled',
      attemptId: 1,
      outcome: { type: 'definitiveFailure', category: 'server' },
    })
    state = importReducer(state, { type: 'confirmed', attemptId: 2 })
    state = importReducer(state, {
      type: 'settled',
      attemptId: 1,
      outcome: { type: 'unknown' },
    })

    expect(state.phase).toBe('importing')
  })

  it('keeps a confirmed draft and allows clash-only alternate-key entry', () => {
    let state = importReducer(importInitialState, { type: 'selected', file })
    state = importReducer(state, { type: 'alternateKeyChanged', value: 'ALT' })
    expect(state.alternateKey).toBe('')
    state = importReducer(state, { type: 'confirmed', attemptId: 1 })
    state = importReducer(state, {
      type: 'settled',
      attemptId: 1,
      outcome: {
        type: 'definitiveFailure',
        category: 'keyConflict',
        code: 'BOARD_KEY_CONFLICT',
      },
    })

    expect(state.phase).toBe('clash')
    expect(state.file).toBe(file)
    expect(state.alternateKey).toBe('')
  })

  it('replaces rejected-file state and retains reusable drafts on definitive rejection', () => {
    let state = importReducer(importInitialState, { type: 'selected', file })
    state = importReducer(state, { type: 'confirmed', attemptId: 1 })
    state = importReducer(state, {
      type: 'settled',
      attemptId: 1,
      outcome: {
        type: 'definitiveFailure',
        category: 'validation',
        code: 'INVALID_FILE',
      },
    })
    expect(state.file).toBe(file)
    state = importReducer(state, {
      type: 'selected',
      file: {
        name: 'replacement.json',
        bytes: createImmutableBytes(new Uint8Array([4])),
      },
    })

    expect(state.phase).toBe('selected')
    expect(state.file?.name).toBe('replacement.json')
    expect(state.failure).toBeUndefined()
  })

  it('completes an attempt once and dismisses to initial state', () => {
    let state = importReducer(importInitialState, { type: 'selected', file })
    state = importReducer(state, { type: 'confirmed', attemptId: 1 })
    state = importReducer(state, {
      type: 'settled',
      attemptId: 1,
      outcome: {
        type: 'imported',
        board: {
          id: 'board-1',
          ownerId: 'user-1',
          name: 'Roadmap',
          key: 'ROAD',
          createdAt: '2026-12-18T00:00:00Z',
          updatedAt: '2026-12-18T00:00:00Z',
        },
      },
    })
    expect(state.phase).toBe('success')
    state = importReducer(state, { type: 'dismissed' })

    expect(state).toEqual(importInitialState)
  })
})

describe('exportReducer', () => {
  it('does not dismiss a pending acquisition', () => {
    let state = exportReducer(exportInitialState, {
      type: 'acquisitionStarted',
      attemptId: 1,
    })
    state = exportReducer(state, { type: 'dismissed' })
    expect(state.phase).toBe('acquiring')
  })

  it('ignores a stale acquisition after dismissal', () => {
    let state = exportReducer(exportInitialState, {
      type: 'acquisitionStarted',
      attemptId: 1,
    })
    state = exportReducer(state, {
      type: 'acquired',
      attemptId: 1,
      bytes: createImmutableBytes(new Uint8Array([1])),
      filename: 'board.json',
    })
    state = exportReducer(state, { type: 'deliveryFailed' })
    state = exportReducer(state, { type: 'dismissed' })
    state = exportReducer(state, {
      type: 'acquired',
      attemptId: 1,
      bytes: createImmutableBytes(new Uint8Array([1])),
      filename: 'board.json',
    })
    expect(state.phase).toBe('idle')
  })

  it('releases the export snapshot after a successful handoff', () => {
    let state = exportReducer(exportInitialState, {
      type: 'acquisitionStarted',
      attemptId: 1,
    })
    state = exportReducer(state, {
      type: 'acquired',
      attemptId: 1,
      bytes: createImmutableBytes(new Uint8Array([1])),
      filename: 'board.json',
    })
    state = exportReducer(state, { type: 'deliverySucceeded' })
    expect(state.bytes).toBeUndefined()
    expect(state.phase).toBe('delivered')
  })

  it('separates acquisition from retained delivery retry', () => {
    let state = exportReducer(exportInitialState, {
      type: 'acquisitionStarted',
      attemptId: 1,
    })
    state = exportReducer(state, {
      type: 'acquired',
      attemptId: 1,
      bytes: createImmutableBytes(new Uint8Array([1, 2, 3])),
      filename: 'roadmap.atlante.json',
    })
    state = exportReducer(state, { type: 'deliveryFailed' })
    state = exportReducer(state, { type: 'deliveryRetried' })

    expect(state.phase).toBe('delivering')
    expect(Array.from(state.bytes!.copy())).toEqual([1, 2, 3])
    expect(state.filename).toBe('roadmap.atlante.json')
  })

  it('dismissal releases retained export bytes', () => {
    let state = exportReducer(exportInitialState, {
      type: 'acquisitionStarted',
      attemptId: 1,
    })
    state = exportReducer(state, {
      type: 'acquired',
      attemptId: 1,
      bytes: createImmutableBytes(new Uint8Array([1])),
      filename: 'board.atlante.json',
    })
    state = exportReducer(state, { type: 'deliveryFailed' })
    state = exportReducer(state, { type: 'dismissed' })

    expect(state).toEqual(exportInitialState)
  })
})
