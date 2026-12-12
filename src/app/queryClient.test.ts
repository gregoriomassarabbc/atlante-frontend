// @vitest-environment node
import { expect, it } from 'vitest'
import { createQueryClient } from './queryClient'

it('does not carry cached data into a new application instance', () => {
  const first = createQueryClient()
  first.setQueryData(['fixture'], 'previous')
  expect(createQueryClient().getQueryData(['fixture'])).toBeUndefined()
  first.clear()
})
