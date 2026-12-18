import { describe, expect, it } from 'vitest'
import { normalizeBoardKey } from './boardKey'

describe('normalizeBoardKey', () => {
  it.each([
    ['road', 'ROAD'],
    ['RoAd', 'ROAD'],
    ['ab', 'AB'],
    ['abcde', 'ABCDE'],
  ])('normalizes %s to %s', (input, expected) => {
    expect(normalizeBoardKey(input)).toEqual({ valid: true, value: expected })
  })

  it.each(['', 'A', 'ABCDEF'])(
    'rejects shared out-of-range key %j',
    (input) => {
      expect(normalizeBoardKey(input).valid).toBe(false)
    },
  )

  it.each(['CR1', 'A1', 'A B', 'A1 B', 'A@', 'ABé', 'ＡＢ', 'Aı'])(
    'rejects invalid characters in %j',
    (input) => {
      expect(normalizeBoardKey(input).valid).toBe(false)
    },
  )
})
