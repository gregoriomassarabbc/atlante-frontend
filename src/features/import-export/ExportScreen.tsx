import { useTranslation } from 'react-i18next'
import { Banner } from '../../core/design-system/Banner'
import { Button } from '../../core/design-system/Button'
import { Modal } from '../../core/design-system/Modal'
import type { ExportRootProps, ExportScreenProps } from './contracts'
import { useExportViewModel } from './useExportViewModel'
import './transfer.css'

export function ExportRoot({
  boardId,
  summary,
  repository,
  download,
  onDismiss,
}: ExportRootProps) {
  const { state, start, retryDelivery, dismiss } = useExportViewModel({
    boardId,
    repository,
    download,
  })
  return (
    <ExportScreen
      state={state}
      summary={summary}
      onAction={(action) => {
        switch (action.type) {
          case 'confirm':
            void start()
            break
          case 'retryDelivery':
            void retryDelivery()
            break
          case 'dismiss':
            if (dismiss()) onDismiss()
            break
        }
      }}
    />
  )
}

export function ExportScreen({ state, summary, onAction }: ExportScreenProps) {
  const { t } = useTranslation('import-export')
  const isProgress = state.phase === 'acquiring' || state.phase === 'delivering'
  const counts = t('export.counts', {
    columns: t('export.columns', { count: summary.columnCount }),
    cards: t('export.cards', { count: summary.cardCount }),
    labels: t('export.labels', { count: summary.labelCount }),
  })
  return (
    <Modal
      open
      kind="sheet"
      layout="side"
      isProgress={isProgress}
      className="transfer-sheet"
      title={t('export.title')}
      kicker={t('export.kicker', { boardName: summary.name })}
      closeLabel={t('export.close')}
      onOpenChange={(open) => {
        if (!open) onAction({ type: 'dismiss' })
      }}
      actions={
        <>
          <Button
            variant="secondary"
            onClick={() => onAction({ type: 'dismiss' })}
          >
            {t(state.phase === 'delivered' ? 'export.done' : 'export.cancel')}
          </Button>
          {state.phase !== 'delivered' && (
            <Button
              onClick={() =>
                onAction({
                  type:
                    state.phase === 'deliveryFailure'
                      ? 'retryDelivery'
                      : 'confirm',
                })
              }
            >
              {t(
                state.phase === 'deliveryFailure'
                  ? 'export.retryDelivery'
                  : state.phase === 'acquisitionFailure'
                    ? 'export.retryAcquisition'
                    : 'export.prepare',
              )}
            </Button>
          )}
        </>
      }
    >
      {isProgress && (
        <div className="transfer-progress" role="status">
          <strong className="text-heading-section">
            {t('export.progress')}
          </strong>
          <p>{t('export.progressHelp')}</p>
        </div>
      )}
      {state.phase === 'acquisitionFailure' && (
        <Banner tone="error" title={t('export.failureTitle')}>
          {t('export.acquisitionFailure')}
        </Banner>
      )}
      {state.phase === 'deliveryFailure' && (
        <Banner tone="error" title={t('export.deliveryTitle')}>
          {t('export.deliveryFailure')}
        </Banner>
      )}
      {state.phase === 'delivered' && (
        <Banner tone="success" title={t('export.handoffTitle')}>
          {t('export.handoff')}
        </Banner>
      )}
      <dl className="transfer-summary">
        <dt>{t('export.board')}</dt>
        <dd>{summary.name}</dd>
        <dt>{t('export.contents')}</dt>
        <dd>{counts}</dd>
        <dt>{t('export.formatLabel')}</dt>
        <dd>{t('export.format')}</dd>
      </dl>
    </Modal>
  )
}
