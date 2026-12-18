import type { Board } from '../../core/domain/models'
import type { ExportState, ImportState } from './transferState'
import type {
  ExportOutcome,
  ImmutableBytes,
  ImportOutcome,
  SelectedFilePayload,
} from './types'

export type BrowserFileLike = {
  readonly name: string
  readonly size: number
  readonly arrayBuffer: () => Promise<ArrayBuffer>
}

export type FileReadResult =
  | { type: 'read'; payload: SelectedFilePayload; generation: number }
  | { type: 'oversized'; generation: number }
  | { type: 'readFailure'; generation: number }

export type BrowserFilePort = {
  read(
    file: BrowserFileLike | null,
  ): Promise<FileReadResult | { type: 'cancelled' } | { type: 'stale' }>
  dismiss(): void
}

export type DownloadPort = {
  deliver(payload: {
    bytes: ImmutableBytes
    filename: string
  }): Promise<{ type: 'delivered' } | { type: 'deliveryFailure' }>
  dispose?(): Promise<void>
}

export type ImportRepositoryPort = {
  // The host maps the real repository's results to these outcomes and must not
  // replay an import automatically when its result is unknown.
  importBoard(
    file: SelectedFilePayload,
    alternateKey?: string,
  ): Promise<ImportOutcome>
  // Resolves only after a fresh board-list reload succeeds and is inspectable.
  // The host must not infer that the prior import is absent or replay it.
  reloadAndReviewForUnknownOutcome(): Promise<void>
}

export type ExportRepositoryPort = {
  exportBoard(boardId: string): Promise<ExportOutcome>
}

export type ImportRootProps = {
  // The future host opens import from all boards and navigates after success.
  repository: ImportRepositoryPort
  files: BrowserFilePort
  onImported: (board: Board) => void
  onDismiss: () => void
}

export type ExportSummary = {
  readonly name: string
  readonly columnCount: number
  readonly cardCount: number
  readonly labelCount: number
}

export type ExportRootProps = {
  // The future host opens export for its current board without navigating away.
  boardId: string
  summary: ExportSummary
  repository: ExportRepositoryPort
  download: DownloadPort
  onDismiss: () => void
}

export type ImportScreenAction =
  | { type: 'fileSelected'; file: BrowserFileLike | null }
  | { type: 'confirm' }
  | { type: 'alternateKeyChanged'; value: string }
  | { type: 'reloadRequested' }
  | { type: 'inspectionAcknowledged'; value?: boolean }
  | { type: 'dismiss' }

export type ImportScreenProps = {
  state: ImportState
  onAction: (action: ImportScreenAction) => void
}

export type ExportScreenAction =
  { type: 'confirm' } | { type: 'retryDelivery' } | { type: 'dismiss' }

export type ExportScreenProps = {
  state: ExportState
  summary: ExportSummary
  onAction: (action: ExportScreenAction) => void
}
