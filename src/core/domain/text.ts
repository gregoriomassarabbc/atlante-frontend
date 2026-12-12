export type TextMode = 'single-line' | 'multi-line' | 'password'

export function normalizeText(value: string): string {
  return value
    .replace(/\r\n?/g, '\n')
    .normalize('NFC')
    .replace(/^\p{White_Space}+|\p{White_Space}+$/gu, '')
}

export function normalizePassword(value: string): string {
  return value.normalize('NFC')
}

export function codePointLength(value: string): number {
  return Array.from(value).length
}

export function hasValidCharacters(value: string, mode: TextMode): boolean {
  for (const character of value) {
    const code = character.codePointAt(0)!
    if (code >= 0xd800 && code <= 0xdfff) return false
    if (
      code <= 0x1f &&
      !(mode === 'multi-line' && [9, 10, 13].includes(code))
    ) {
      return false
    }
  }
  return true
}
