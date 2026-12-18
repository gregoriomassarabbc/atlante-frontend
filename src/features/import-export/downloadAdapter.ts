import type { DownloadPort } from './contracts'
import type { ImmutableBytes } from './types'

export type DownloadResult = { type: 'delivered' } | { type: 'deliveryFailure' }

export function createDownloadAdapter(): DownloadPort & {
  dispose(): Promise<void>
} {
  const pending = new Set<Promise<void>>()

  function scheduleRelease(url: string) {
    let task: Promise<void>
    task = new Promise((resolve) => {
      window.setTimeout(() => {
        try {
          URL.revokeObjectURL(url)
        } finally {
          pending.delete(task)
          resolve()
        }
      }, 1_000)
    })
    pending.add(task)
  }

  async function deliver(payload: {
    bytes: ImmutableBytes
    filename: string
  }): Promise<DownloadResult> {
    if (!payload.filename.trim()) return { type: 'deliveryFailure' }

    let url: string | undefined
    let anchor: HTMLAnchorElement | undefined
    let handedOff = false
    try {
      anchor = document.createElement('a')
      const blobBytes = payload.bytes.copy()
      const blob = new Blob([blobBytes.buffer as ArrayBuffer], {
        type: 'application/json',
      })
      url = URL.createObjectURL(blob)
      anchor.href = url
      anchor.download = payload.filename
      anchor.hidden = true
      document.body.appendChild(anchor)
      anchor.click()
      handedOff = true
      return { type: 'delivered' }
    } catch {
      return { type: 'deliveryFailure' }
    } finally {
      anchor?.remove()
      if (url) {
        if (handedOff) scheduleRelease(url)
        else URL.revokeObjectURL(url)
      }
    }
  }

  return {
    deliver,
    async dispose() {
      await Promise.all(pending)
    },
  }
}
