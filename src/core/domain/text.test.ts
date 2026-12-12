// @vitest-environment node
import { describe, expect, it } from 'vitest'
import {
  codePointLength,
  hasValidCharacters,
  normalizePassword,
  normalizeText,
} from './text'
import type { TextMode } from './text'

describe('shared text rules', () => {
  it('normalizes line endings, NFC, and Unicode White_Space without stripping zero-width space', () => {
    expect(normalizeText('\u0085 e\u0301\r\nx\ry \u3000')).toBe('é\nx\ny')
    expect(normalizeText('\u200b')).toBe('\u200b')
  })

  it('normalizes passwords without trimming or changing line endings', () => {
    expect(normalizePassword(' e\u0301\r\n ')).toBe(' é\r\n ')
  })

  it('counts code points rather than UTF-16 units or graphemes', () => {
    expect(codePointLength('👍')).toBe(1)
    expect(codePointLength('👨‍👩‍👧')).toBe(5)
    expect(codePointLength(normalizeText('e\u0301'))).toBe(1)
  })

  it('permits tab and line breaks only in multiline text', () => {
    expect(hasValidCharacters('a\tb\nc\rd', 'multi-line')).toBe(true)
    expect(hasValidCharacters('a\tb', 'single-line')).toBe(false)
    expect(hasValidCharacters('a\nb', 'password')).toBe(false)
  })

  it.each<TextMode>(['single-line', 'multi-line', 'password'])(
    'rejects NUL and unpaired surrogates in %s',
    (mode) => {
      for (const value of ['a\0b', '\ud83d', '\udc00']) {
        expect(hasValidCharacters(value, mode)).toBe(false)
      }
      expect(hasValidCharacters('👍', mode)).toBe(true)
    },
  )
})
