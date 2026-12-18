import type { Board } from '../../core/domain/models'
import { normalizeBoardKey } from './boardKey'
import type {
  ImmutableBytes,
  ImportOutcome,
  SelectedFilePayload,
} from './types'

export type ImportPhase =
  | 'idle'
  | 'selected'
  | 'importing'
  | 'clash'
  | 'definitiveFailure'
  | 'unknownRecovery'
  | 'success'

export type ImportState = {
  phase: ImportPhase
  file?: SelectedFilePayload
  fileReadPending?: boolean
  fileError?: 'oversized' | 'readFailure'
  alternateKey: string
  failure?: Extract<ImportOutcome, { type: 'definitiveFailure' }>
  board?: Board
  attemptId?: number
  unknownAttemptId?: number
  unknownReloadId?: number
  unknownReloadStatus?: 'idle' | 'loading' | 'failed' | 'succeeded'
  unknownInspectionAcknowledged?: boolean
}

export const importInitialState: ImportState = {
  phase: 'idle',
  alternateKey: '',
}

export type ImportAction =
  | { type: 'fileReadStarted' }
  | { type: 'fileReadFailed'; reason: 'oversized' | 'readFailure' }
  | { type: 'selected'; file: SelectedFilePayload }
  | { type: 'alternateKeyChanged'; value: string }
  | { type: 'confirmed'; attemptId: number }
  | { type: 'settled'; attemptId: number; outcome: ImportOutcome }
  | { type: 'unknownReloadStarted'; attemptId: number }
  | { type: 'unknownReloadFailed'; attemptId: number }
  | { type: 'unknownReloadSucceeded'; attemptId: number }
  | { type: 'unknownInspectionAcknowledged'; value?: boolean }
  | { type: 'dismissed' }

// Attempt and reload IDs must be unique for the lifetime of the mounted flow.
export function importReducer(
  state: ImportState,
  action: ImportAction,
): ImportState {
  switch (action.type) {
    case 'fileReadStarted':
      return state.phase === 'importing' || state.phase === 'success'
        ? state
        : { ...state, fileReadPending: true, fileError: undefined }
    case 'fileReadFailed':
      if (state.phase === 'importing' || state.phase === 'success') return state
      return {
        ...(state.phase === 'unknownRecovery' ? state : importInitialState),
        file: undefined,
        fileReadPending: false,
        fileError: action.reason,
        alternateKey: '',
      }
    case 'selected':
      if (state.phase === 'importing' || state.phase === 'success') return state
      if (state.phase === 'unknownRecovery') {
        return {
          ...state,
          file: action.file,
          fileReadPending: false,
          fileError: undefined,
          alternateKey: '',
          failure: undefined,
        }
      }
      return {
        ...importInitialState,
        phase: 'selected',
        file: action.file,
      }
    case 'alternateKeyChanged':
      return state.phase === 'clash'
        ? { ...state, alternateKey: action.value }
        : state
    case 'confirmed': {
      const key =
        state.phase === 'clash'
          ? normalizeBoardKey(state.alternateKey)
          : undefined
      return state.file &&
        !state.fileReadPending &&
        (key === undefined || key.valid) &&
        state.failure?.category !== 'invalidFile' &&
        (state.phase === 'selected' ||
          state.phase === 'clash' ||
          state.phase === 'definitiveFailure' ||
          (state.phase === 'unknownRecovery' &&
            state.unknownReloadStatus === 'succeeded' &&
            state.unknownInspectionAcknowledged))
        ? {
            ...state,
            alternateKey: key?.valid ? key.value : state.alternateKey,
            phase: 'importing',
            attemptId: action.attemptId,
          }
        : state
    }
    case 'settled':
      if (state.phase !== 'importing' || state.attemptId !== action.attemptId) {
        return state
      }
      if (action.outcome.type === 'imported') {
        return {
          ...state,
          phase: 'success',
          board: action.outcome.board,
        }
      }
      if (action.outcome.type === 'unknown') {
        return {
          ...state,
          phase: 'unknownRecovery',
          unknownAttemptId: action.attemptId,
          unknownReloadId: undefined,
          unknownReloadStatus: 'idle',
          unknownInspectionAcknowledged: false,
        }
      }
      return {
        ...state,
        phase:
          action.outcome.category === 'keyConflict'
            ? 'clash'
            : 'definitiveFailure',
        failure: action.outcome,
      }
    case 'unknownReloadStarted':
      return state.phase === 'unknownRecovery'
        ? {
            ...state,
            unknownReloadId: action.attemptId,
            unknownReloadStatus: 'loading',
            unknownInspectionAcknowledged: false,
          }
        : state
    case 'unknownReloadFailed':
    case 'unknownReloadSucceeded':
      if (
        state.phase !== 'unknownRecovery' ||
        state.unknownReloadStatus !== 'loading' ||
        state.unknownReloadId !== action.attemptId
      ) {
        return state
      }
      return {
        ...state,
        unknownReloadStatus:
          action.type === 'unknownReloadSucceeded' ? 'succeeded' : 'failed',
      }
    case 'unknownInspectionAcknowledged':
      return state.phase === 'unknownRecovery' &&
        state.unknownReloadStatus === 'succeeded'
        ? { ...state, unknownInspectionAcknowledged: action.value ?? true }
        : state
    case 'dismissed':
      return state.phase === 'importing' ? state : importInitialState
  }
}

export type ExportPhase =
  | 'idle'
  | 'acquiring'
  | 'delivering'
  | 'deliveryFailure'
  | 'delivered'
  | 'acquisitionFailure'

export type ExportState = {
  phase: ExportPhase
  attemptId?: number
  bytes?: ImmutableBytes
  filename?: string
}

export const exportInitialState: ExportState = { phase: 'idle' }

export type ExportAction =
  | { type: 'acquisitionStarted'; attemptId: number }
  | {
      type: 'acquired'
      attemptId: number
      bytes: ImmutableBytes
      filename: string
    }
  | { type: 'acquisitionFailed'; attemptId: number }
  | { type: 'deliveryFailed' }
  | { type: 'deliveryRetried' }
  | { type: 'deliverySucceeded' }
  | { type: 'dismissed' }

export function exportReducer(
  state: ExportState,
  action: ExportAction,
): ExportState {
  switch (action.type) {
    case 'acquisitionStarted':
      return state.phase === 'idle' || state.phase === 'acquisitionFailure'
        ? { phase: 'acquiring', attemptId: action.attemptId }
        : state
    case 'acquired':
      if (state.phase !== 'acquiring' || state.attemptId !== action.attemptId) {
        return state
      }
      return {
        phase: 'delivering',
        attemptId: action.attemptId,
        bytes: action.bytes,
        filename: action.filename,
      }
    case 'acquisitionFailed':
      return state.phase === 'acquiring' && state.attemptId === action.attemptId
        ? { phase: 'acquisitionFailure' }
        : state
    case 'deliveryFailed':
      return state.phase === 'delivering'
        ? { ...state, phase: 'deliveryFailure' }
        : state
    case 'deliveryRetried':
      return state.phase === 'deliveryFailure'
        ? { ...state, phase: 'delivering' }
        : state
    case 'deliverySucceeded':
      return state.phase === 'delivering' ? { phase: 'delivered' } : state
    case 'dismissed':
      return state.phase === 'acquiring' || state.phase === 'delivering'
        ? state
        : exportInitialState
  }
}
