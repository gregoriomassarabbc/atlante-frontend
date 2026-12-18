import type {
  BrowserFileLike,
  BrowserFilePort,
  FileReadResult,
} from './contracts'
import { createImmutableBytes } from './types'

export const IMPORT_FILE_SIZE_LIMIT = 5_242_880

export async function readSelectedFile(
  file: BrowserFileLike,
  generation = 0,
): Promise<FileReadResult> {
  if (file.size > IMPORT_FILE_SIZE_LIMIT) {
    return { type: 'oversized', generation }
  }
  try {
    const buffer = await file.arrayBuffer()
    return {
      type: 'read',
      generation,
      payload: {
        name: file.name,
        bytes: createImmutableBytes(new Uint8Array(buffer)),
      },
    }
  } catch {
    return { type: 'readFailure', generation }
  }
}

export function resetFileInput(input: HTMLInputElement): void {
  input.value = ''
}

export function isCurrentFileRead(
  result: FileReadResult,
  currentGeneration: number,
): boolean {
  return result.generation === currentGeneration
}

export function createFileSelectionReader(): BrowserFilePort {
  let generation = 0
  return {
    async read(file: BrowserFileLike | null) {
      if (!file) return { type: 'cancelled' } as const
      const current = ++generation
      const result = await readSelectedFile(file, current)
      return isCurrentFileRead(result, generation)
        ? result
        : ({ type: 'stale' } as const)
    },
    dismiss() {
      generation++
    },
  }
}
