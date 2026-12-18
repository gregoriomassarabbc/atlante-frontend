import { useEffect, useRef, useState } from 'react'
import type { DownloadPort, ExportRepositoryPort } from './contracts'
import { exportInitialState, exportReducer } from './transferState'
import type { ExportAction } from './transferState'
import type { ImmutableBytes } from './types'

export function useExportViewModel({
  boardId,
  repository,
  download,
}: {
  boardId: string
  repository: ExportRepositoryPort
  download: DownloadPort
}) {
  const [state, setState] = useState(exportInitialState)
  const currentState = useRef(exportInitialState)
  const generation = useRef({ value: 0 })
  const running = useRef(false)
  const mounted = useRef(false)

  useEffect(() => {
    const stateRef = currentState
    const sequence = generation.current
    mounted.current = true
    return () => {
      mounted.current = false
      sequence.value++
      stateRef.current = exportInitialState
    }
  }, [])

  useEffect(
    () => () => {
      void download.dispose?.()
    },
    [download],
  )

  function send(action: ExportAction) {
    currentState.current = exportReducer(currentState.current, action)
    setState(currentState.current)
  }

  function isCurrent(attempt: number) {
    return mounted.current && generation.current.value === attempt
  }

  async function deliver(
    payload: { bytes: ImmutableBytes; filename: string },
    attempt: number,
  ) {
    let delivered = false
    try {
      delivered = (await download.deliver(payload)).type === 'delivered'
    } catch {
      delivered = false
    }
    if (isCurrent(attempt)) {
      send({ type: delivered ? 'deliverySucceeded' : 'deliveryFailed' })
    }
  }

  async function start() {
    if (
      running.current ||
      (currentState.current.phase !== 'idle' &&
        currentState.current.phase !== 'acquisitionFailure')
    )
      return
    running.current = true
    const attempt = ++generation.current.value
    send({ type: 'acquisitionStarted', attemptId: attempt })
    try {
      const outcome = await repository.exportBoard(boardId)
      if (!isCurrent(attempt)) return
      if (outcome.type === 'failure') {
        send({ type: 'acquisitionFailed', attemptId: attempt })
        return
      }
      const payload = { bytes: outcome.bytes, filename: outcome.filename }
      send({ type: 'acquired', attemptId: attempt, ...payload })
      await deliver(payload, attempt)
    } catch {
      if (isCurrent(attempt)) {
        send({ type: 'acquisitionFailed', attemptId: attempt })
      }
    } finally {
      if (generation.current.value === attempt) running.current = false
    }
  }

  async function retryDelivery() {
    const snapshot = currentState.current
    if (
      running.current ||
      snapshot.phase !== 'deliveryFailure' ||
      !snapshot.bytes ||
      snapshot.filename === undefined
    ) {
      return
    }
    running.current = true
    const attempt = ++generation.current.value
    send({ type: 'deliveryRetried' })
    try {
      await deliver(
        { bytes: snapshot.bytes, filename: snapshot.filename },
        attempt,
      )
    } finally {
      if (generation.current.value === attempt) running.current = false
    }
  }

  function dismiss() {
    if (running.current) return false
    generation.current.value++
    send({ type: 'dismissed' })
    void download.dispose?.()
    return true
  }

  return {
    state,
    start,
    retryDelivery,
    dismiss,
  }
}
