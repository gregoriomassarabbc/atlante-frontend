import { fieldLimits } from '../../core/domain/fieldLimits'
import {
  codePointLength,
  hasValidCharacters,
  normalizeText,
} from '../../core/domain/text'

export type BoardKeyResult = { valid: true; value: string } | { valid: false }

export function normalizeBoardKey(input: string): BoardKeyResult {
  const normalized = normalizeText(input).replace(/[a-z]/g, (character) =>
    character.toUpperCase(),
  )
  const length = codePointLength(normalized)
  if (
    length < fieldLimits.boardKey.min ||
    length > fieldLimits.boardKey.max ||
    !hasValidCharacters(normalized, 'single-line') ||
    !/^[A-Z]+$/.test(normalized)
  ) {
    return { valid: false }
  }
  return { valid: true, value: normalized }
}
