import type { Board } from '../../core/domain/models'

const immutableBytesBrand: unique symbol = Symbol('immutableBytes')

export type ImmutableBytes = {
  readonly [immutableBytesBrand]: true
  readonly byteLength: number
  copy(): Uint8Array
}

export function createImmutableBytes(bytes: Uint8Array): ImmutableBytes {
  const snapshot = Uint8Array.from(bytes)
  return Object.freeze({
    [immutableBytesBrand]: true as const,
    byteLength: snapshot.byteLength,
    copy: () => Uint8Array.from(snapshot),
  })
}

export type SelectedFilePayload = {
  readonly name: string
  readonly bytes: ImmutableBytes
}

export type ImportRejectionCategory =
  | 'invalidFile'
  | 'keyConflict'
  | 'validation'
  | 'limit'
  | 'conflict'
  | 'unauthorized'
  | 'server'
  | 'unknown'

export type ImportDefinitiveFailure = {
  type: 'definitiveFailure'
  category: ImportRejectionCategory
  code?: string
  status?: number
  fieldCode?: string
}

export type ImportOutcome =
  | { type: 'imported'; board: Board }
  | ImportDefinitiveFailure
  | { type: 'unknown' }

export type ExportOutcome =
  | {
      type: 'exported'
      bytes: ImmutableBytes
      filename: string
    }
  | {
      type: 'failure'
      category: 'acquisition' | 'unknown'
    }
