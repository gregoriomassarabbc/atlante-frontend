import { Blob as NodeBlob } from 'node:buffer'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { createDownloadAdapter } from './downloadAdapter'
import { createImmutableBytes } from './types'

afterEach(() => {
  vi.restoreAllMocks()
  vi.useRealTimers()
})

describe('deliverExport', () => {
  it('cleans up a handed-off URL after the adapter is disposed', async () => {
    vi.useFakeTimers()
    const revokeObjectURL = vi.fn()
    vi.stubGlobal('URL', {
      ...URL,
      createObjectURL: vi.fn().mockReturnValue('blob:disposed'),
      revokeObjectURL,
    })
    vi.spyOn(HTMLAnchorElement.prototype, 'click').mockImplementation(() => {
      expect(revokeObjectURL).not.toHaveBeenCalled()
    })
    const adapter = createDownloadAdapter()
    await adapter.deliver({
      bytes: createImmutableBytes(new Uint8Array([0, 255])),
      filename: 'board.json',
    })
    const disposed = adapter.dispose()
    vi.runAllTimers()
    await disposed
    expect(revokeObjectURL).toHaveBeenCalledExactlyOnceWith('blob:disposed')
  })
  it('preserves exact bytes and filename and cleans browser resources', async () => {
    vi.useFakeTimers()
    vi.stubGlobal('Blob', NodeBlob)
    const revoke = vi.fn()
    const createObjectURL = vi.fn().mockReturnValue('blob:board')
    vi.stubGlobal('URL', {
      ...URL,
      createObjectURL,
      revokeObjectURL: revoke,
    })
    const click = vi.fn()
    const append = vi.spyOn(document.body, 'appendChild')
    const remove = vi.spyOn(HTMLAnchorElement.prototype, 'remove')
    vi.spyOn(HTMLAnchorElement.prototype, 'click').mockImplementation(click)

    const bytes = createImmutableBytes(new Uint8Array([0, 255, 128]))
    const result = await createDownloadAdapter().deliver({
      bytes,
      filename: 'board.atlante.json',
    })

    expect(result).toEqual({ type: 'delivered' })
    expect(createObjectURL).toHaveBeenCalledWith(
      expect.objectContaining({ type: 'application/json' }),
    )
    const blob = createObjectURL.mock.calls[0]?.[0] as NodeBlob
    expect(Array.from(new Uint8Array(await blob.arrayBuffer()))).toEqual([
      0, 255, 128,
    ])
    expect(append).toHaveBeenCalledWith(
      expect.objectContaining({
        download: 'board.atlante.json',
      }),
    )
    expect(click).toHaveBeenCalledOnce()
    expect(remove).toHaveBeenCalledOnce()
    vi.runAllTimers()
    expect(revoke).toHaveBeenCalledWith('blob:board')
  })

  it('rejects missing filename without fabricating it', async () => {
    await expect(
      createDownloadAdapter().deliver({
        bytes: createImmutableBytes(new Uint8Array([1])),
        filename: '',
      }),
    ).resolves.toEqual({ type: 'deliveryFailure' })
  })

  it('reports a safe failure if the browser cannot create a download anchor', async () => {
    vi.spyOn(document, 'createElement').mockImplementation(() => {
      throw new Error('browser detail')
    })

    await expect(
      createDownloadAdapter().deliver({
        bytes: createImmutableBytes(new Uint8Array([1])),
        filename: 'board.json',
      }),
    ).resolves.toEqual({ type: 'deliveryFailure' })
  })

  it('reports anchor delivery failure and still removes/revokes resources', async () => {
    vi.useFakeTimers()
    vi.stubGlobal('URL', {
      ...URL,
      createObjectURL: vi.fn().mockReturnValue('blob:failure'),
      revokeObjectURL: vi.fn(),
    })
    vi.spyOn(HTMLAnchorElement.prototype, 'click').mockImplementation(() => {
      throw new Error('secret')
    })
    const remove = vi.spyOn(HTMLAnchorElement.prototype, 'remove')

    await expect(
      createDownloadAdapter().deliver({
        bytes: createImmutableBytes(new Uint8Array([1])),
        filename: 'board.json',
      }),
    ).resolves.toEqual({ type: 'deliveryFailure' })
    expect(remove).toHaveBeenCalledOnce()
    expect(URL.revokeObjectURL).toHaveBeenCalledWith('blob:failure')
  })
})
