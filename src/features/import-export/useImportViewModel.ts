import { useEffect, useRef, useState } from 'react'
import type { ImportRootProps, ImportScreenAction } from './contracts'
import { importInitialState, importReducer } from './transferState'
import type { ImportAction } from './transferState'
import type { ImportOutcome } from './types'

export function useImportViewModel({
  repository,
  files,
  onImported,
  onDismiss,
}: ImportRootProps) {
  const [state, setState] = useState(importInitialState)
  const currentState = useRef(importInitialState)
  const generation = useRef({ value: 0 })
  const mounted = useRef(false)
  const importing = useRef(false)
  const reloading = useRef<number | null>(null)

  useEffect(() => {
    const sequence = generation.current
    const stateRef = currentState
    const reloadRef = reloading
    mounted.current = true
    return () => {
      mounted.current = false
      sequence.value++
      stateRef.current = importInitialState
      reloadRef.current = null
      files.dismiss()
    }
  }, [files])

  function send(action: ImportAction) {
    currentState.current = importReducer(currentState.current, action)
    setState(currentState.current)
  }

  function isCurrent(attempt: number) {
    return mounted.current && generation.current.value === attempt
  }

  async function onAction(action: ImportScreenAction): Promise<void> {
    switch (action.type) {
      case 'fileSelected': {
        if (
          importing.current ||
          currentState.current.phase === 'success' ||
          !action.file
        )
          return
        send({ type: 'fileReadStarted' })
        const result = await files.read(action.file)
        if (!mounted.current) return
        if (result.type === 'read') {
          send({ type: 'selected', file: result.payload })
        } else if (
          result.type === 'oversized' ||
          result.type === 'readFailure'
        ) {
          send({ type: 'fileReadFailed', reason: result.type })
        }
        return
      }
      case 'alternateKeyChanged':
        send(action)
        return
      case 'inspectionAcknowledged':
        send({ type: 'unknownInspectionAcknowledged', value: action.value })
        return
      case 'reloadRequested': {
        if (
          reloading.current !== null ||
          currentState.current.phase !== 'unknownRecovery'
        )
          return
        const attempt = ++generation.current.value
        reloading.current = attempt
        send({ type: 'unknownReloadStarted', attemptId: attempt })
        try {
          await repository.reloadAndReviewForUnknownOutcome()
          if (isCurrent(attempt))
            send({ type: 'unknownReloadSucceeded', attemptId: attempt })
        } catch {
          if (isCurrent(attempt))
            send({ type: 'unknownReloadFailed', attemptId: attempt })
        } finally {
          if (reloading.current === attempt) reloading.current = null
        }
        return
      }
      case 'confirm': {
        if (importing.current) return
        const attempt = generation.current.value + 1
        const next = importReducer(currentState.current, {
          type: 'confirmed',
          attemptId: attempt,
        })
        if (
          next.phase !== 'importing' ||
          next.attemptId !== attempt ||
          !next.file
        )
          return
        generation.current.value = attempt
        importing.current = true
        send({ type: 'confirmed', attemptId: attempt })
        let outcome: ImportOutcome
        try {
          outcome = await repository.importBoard(
            next.file,
            next.alternateKey || undefined,
          )
        } catch {
          outcome = { type: 'unknown' }
        } finally {
          importing.current = false
        }
        if (!isCurrent(attempt)) return
        send({ type: 'settled', attemptId: attempt, outcome })
        if (outcome.type === 'imported') onImported(outcome.board)
        return
      }
      case 'dismiss':
        if (importing.current) return
        generation.current.value++
        reloading.current = null
        files.dismiss()
        send({ type: 'dismissed' })
        onDismiss()
        return
    }
  }

  return { state, onAction }
}
