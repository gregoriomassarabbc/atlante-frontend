import { expect, it } from 'vitest'
import { createImmutableBytes } from './types'

it('retains the original snapshot when source and returned copies are mutated', () => {
  const source = new Uint8Array([0, 255, 128])
  const snapshot = createImmutableBytes(source)
  source[0] = 9
  const copy = snapshot.copy()
  copy[1] = 9

  expect(Array.from(snapshot.copy())).toEqual([0, 255, 128])
})
