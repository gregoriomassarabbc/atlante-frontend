import { useId } from 'react'
import { useTranslation } from 'react-i18next'
import { Banner } from '../../core/design-system/Banner'
import { Button } from '../../core/design-system/Button'
import { Checkbox } from '../../core/design-system/Checkbox'
import { Modal } from '../../core/design-system/Modal'
import { TextField } from '../../core/design-system/TextField'
import { normalizeBoardKey } from './boardKey'
import type { ImportRootProps, ImportScreenProps } from './contracts'
import { resetFileInput } from './fileAdapter'
import { useImportViewModel } from './useImportViewModel'
import './transfer.css'

export function ImportRoot(props: ImportRootProps) {
  const { state, onAction } = useImportViewModel(props)
  return (
    <ImportScreen
      state={state}
      onAction={(action) => {
        void onAction(action)
      }}
    />
  )
}

export function ImportScreen({ state, onAction }: ImportScreenProps) {
  const { t } = useTranslation('import-export')
  const fileErrorId = useId()
  const isProgress = state.phase === 'importing'
  const hasFileError = Boolean(
    state.fileError || state.failure?.category === 'invalidFile',
  )
  const invalidKey =
    state.phase === 'clash' && !normalizeBoardKey(state.alternateKey).valid
  return (
    <Modal
      open
      kind="sheet"
      layout="side"
      isProgress={isProgress}
      className="transfer-sheet"
      title={t(isProgress ? 'import.progressTitle' : 'import.title')}
      kicker={t('import.kicker')}
      closeLabel={t('import.close')}
      onOpenChange={(open) => {
        if (!open) onAction({ type: 'dismiss' })
      }}
      actions={
        <>
          <Button
            variant="secondary"
            onClick={() => onAction({ type: 'dismiss' })}
          >
            {t('import.cancel')}
          </Button>
          <Button
            disabled={
              !state.file ||
              state.fileReadPending ||
              state.failure?.category === 'invalidFile' ||
              invalidKey ||
              (state.phase === 'unknownRecovery' &&
                (state.unknownReloadStatus !== 'succeeded' ||
                  !state.unknownInspectionAcknowledged))
            }
            onClick={() => onAction({ type: 'confirm' })}
          >
            {t('import.confirm')}
          </Button>
        </>
      }
    >
      {isProgress ? (
        <div className="transfer-progress" role="status">
          <strong className="text-heading-section">
            {t('import.progress')}
          </strong>
          <p>{t('import.progressHelp')}</p>
        </div>
      ) : (
        <>
          {state.phase === 'definitiveFailure' &&
            state.failure?.category !== 'invalidFile' && (
              <Banner tone="error" title={t('import.failureTitle')}>
                {state.failure?.category === 'unauthorized' ||
                state.failure?.status === 401 ||
                state.failure?.status === 403
                  ? t('import.permissionFailure')
                  : state.failure?.category === 'server' ||
                      (state.failure?.status !== undefined &&
                        state.failure.status >= 500)
                    ? t('import.serviceFailure')
                    : t('import.generalFailure')}
              </Banner>
            )}
          {state.phase === 'unknownRecovery' && (
            <>
              <Banner tone="warning" title={t('import.unknownTitle')}>
                {t('import.unknownHelp')}
              </Banner>
              {state.unknownReloadStatus === 'failed' && (
                <Banner tone="error" title={t('import.reloadFailed')} />
              )}
              <Button
                variant="secondary"
                isLoading={state.unknownReloadStatus === 'loading'}
                onClick={() => onAction({ type: 'reloadRequested' })}
              >
                {t(
                  state.unknownReloadStatus === 'loading'
                    ? 'import.reloading'
                    : 'import.reload',
                )}
              </Button>
              {state.unknownReloadStatus === 'succeeded' && (
                <div className="transfer-acknowledgment">
                  <Checkbox
                    label={t('import.acknowledge')}
                    checked={Boolean(state.unknownInspectionAcknowledged)}
                    onChange={(event) =>
                      onAction({
                        type: 'inspectionAcknowledged',
                        value: event.currentTarget.checked,
                      })
                    }
                  />
                  <span>{t('import.acknowledge')}</span>
                </div>
              )}
            </>
          )}
          {state.phase === 'clash' && (
            <>
              <Banner tone="error" title={t('import.clashTitle')}>
                {t('import.clashHelp')}
              </Banner>
              <TextField
                label={t('import.alternateKey')}
                value={state.alternateKey}
                isError={invalidKey && state.alternateKey.length > 0}
                message={
                  invalidKey && state.alternateKey.length > 0
                    ? t('import.invalidKey')
                    : undefined
                }
                onChange={(event) =>
                  onAction({
                    type: 'alternateKeyChanged',
                    value: event.currentTarget.value,
                  })
                }
              />
            </>
          )}
          {hasFileError && (
            <Banner
              id={fileErrorId}
              tone="error"
              title={t('import.fileErrorTitle')}
            >
              {state.fileError === 'oversized'
                ? t('import.oversized')
                : state.fileError === 'readFailure'
                  ? t('import.readFailure')
                  : t('import.invalidFile')}
            </Banner>
          )}
          <p>{t('import.description')}</p>
          <label className="transfer-file-picker">
            <span>{t('import.choose')}</span>
            <span className="text-metadata-default">
              {t('import.chooseHelp')}
            </span>
            <input
              type="file"
              aria-label={t('import.choose')}
              aria-invalid={hasFileError || undefined}
              aria-describedby={hasFileError ? fileErrorId : undefined}
              className="transfer-file-picker__input"
              onChange={(event) => {
                const file = event.currentTarget.files?.[0] ?? null
                resetFileInput(event.currentTarget)
                onAction({ type: 'fileSelected', file })
              }}
            />
          </label>
          {state.file && (
            <div className="transfer-file-name">{state.file.name}</div>
          )}
        </>
      )}
    </Modal>
  )
}
