import { http, HttpResponse } from 'msw'
import { expect, it } from 'vitest'
import { server } from './testSetup'

it('intercepts a synthetic test-only request', async () => {
  server.use(
    http.get('https://fixture.test/example', () =>
      HttpResponse.json({ fixture: true }),
    ),
  )
  const response = await fetch('https://fixture.test/example')
  expect(await response.json()).toEqual({ fixture: true })
})
