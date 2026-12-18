import { useEffect, useRef, useState } from 'react'
import { Banner } from '../../core/design-system/Banner'
import { Button } from '../../core/design-system/Button'
import { Checkbox } from '../../core/design-system/Checkbox'
import { Chip } from '../../core/design-system/Chip'
import { Icon } from '../../core/design-system/Icon'
import { IconButton } from '../../core/design-system/IconButton'
import { Modal } from '../../core/design-system/Modal'
import { MultilineField } from '../../core/design-system/MultilineField'
import { NavigationItem } from '../../core/design-system/NavigationItem'
import { Skeleton } from '../../core/design-system/Skeleton'
import { TextField } from '../../core/design-system/TextField'
import { Toast } from '../../core/design-system/Toast'
import type { ToastMessage } from '../../core/design-system/Toast'
import { BoardIcon } from '../../core/design-system/icons/BoardIcon'
import { CloseIcon } from '../../core/design-system/icons/CloseIcon'
import { EyeIcon } from '../../core/design-system/icons/EyeIcon'
import { WarningIcon } from '../../core/design-system/icons/WarningIcon'
import { usePhoneMode } from '../../core/design-system/usePhoneMode'
import './showcase.css'

const overlayExamples = [
  { kind: 'dialog', layout: 'centered', tone: 'neutral' },
  { kind: 'dialog', layout: 'centered', tone: 'warning' },
  { kind: 'dialog', layout: 'bottom', tone: 'neutral' },
  { kind: 'dialog', layout: 'bottom', tone: 'warning' },
  { kind: 'sheet', layout: 'side' },
  { kind: 'sheet', layout: 'bottom' },
  { kind: 'dialog', layout: 'centered', tone: 'neutral', isProgress: true },
] as const

function FieldExamples() {
  const [single, setSingle] = useState('')
  const [multiline, setMultiline] = useState('')
  const [values, setValues] = useState({
    title:
      'An existing title that wraps naturally when the available width narrows',
    general: 'First line\nSecond line\nThird line\nFourth line\nFifth line',
    description: 'A growing description. '.repeat(60),
  })
  return (
    <section className="ds-showcase__section">
      <h2 className="text-heading-section">Fields</h2>
      <TextField
        label="Single-line field"
        placeholder="Placeholder"
        value={single}
        onChange={(event) => setSingle(event.target.value)}
      />
      <TextField
        label="Validation error"
        value=""
        readOnly
        isError
        message="Caller-provided validation message"
      />
      <TextField
        label="Filled single-line field"
        value="Caller-owned value"
        readOnly
      />
      <TextField
        label="Save error"
        value="Unchanged caller value"
        readOnly
        isError
        message="Caller-provided save failure"
      />
      {(['title', 'general', 'description'] as const).map((kind) => (
        <MultilineField
          key={kind}
          kind={kind}
          label={`${kind} multiline`}
          value={values[kind]}
          onChange={(event) =>
            setValues({ ...values, [kind]: event.target.value })
          }
        />
      ))}
      <MultilineField
        label="Empty multiline field"
        placeholder="Placeholder"
        value={multiline}
        onChange={(event) => setMultiline(event.target.value)}
      />
      <MultilineField
        label="Multiline error"
        value="Caller-owned text"
        readOnly
        isError
        message="Caller-provided save failure"
      />
    </section>
  )
}

function OverlayExamples() {
  const [overlay, setOverlay] = useState<
    (typeof overlayExamples)[number] | null
  >(null)
  const phone = usePhoneMode()
  const progress =
    overlay !== null && 'isProgress' in overlay && overlay.isProgress
  useEffect(() => {
    if (!progress) return
    const timer = setTimeout(() => setOverlay(null), 2000)
    return () => clearTimeout(timer)
  }, [progress])
  return (
    <section className="ds-showcase__section">
      <h2 className="text-heading-section">Sheets and dialogs</h2>
      <p>
        Layouts are explicit. Bottom sheets require a viewport below 780px.
        Progress ends after two seconds. Dragging does not move sheets.
      </p>
      <div className="ds-showcase__row">
        {overlayExamples.map((variant, index) => (
          <Button
            key={index}
            variant="secondary"
            disabled={
              variant.kind === 'sheet' && variant.layout === 'bottom' && !phone
            }
            onClick={() => setOverlay(variant)}
          >
            {'isProgress' in variant
              ? 'Progress dialog'
              : `${variant.kind} ${variant.layout}${'tone' in variant ? ` ${variant.tone}` : ''}`}
          </Button>
        ))}
      </div>
      {overlay && (
        <Modal
          {...overlay}
          open
          onOpenChange={(open) => {
            if (!open) setOverlay(null)
          }}
          title="Overlay preview"
          kicker="Component example"
          closeLabel="Close preview"
          actions={
            <>
              <Button
                variant="secondary"
                size="touch"
                onClick={() => setOverlay(null)}
              >
                Cancel
              </Button>
              <Button
                size="touch"
                variant={
                  'tone' in overlay && overlay.tone === 'warning'
                    ? 'destructive'
                    : 'primary'
                }
                onClick={() => setOverlay(null)}
              >
                Continue
              </Button>
            </>
          }
        >
          {progress ? (
            <p>Simulated caller-owned work is in progress.</p>
          ) : (
            <MultilineField
              kind="description"
              label="Description in a scrolling panel"
              value={'Long description content. '.repeat(150)}
              readOnly
            />
          )}
        </Modal>
      )}
    </section>
  )
}

function FeedbackExamples() {
  const [checked, setChecked] = useState(false)
  const [toast, setToast] = useState<ToastMessage | null>(null)
  const sequence = useRef(0)
  return (
    <section className="ds-showcase__section">
      <h2 className="text-heading-section">Feedback and utilities</h2>
      <div className="ds-showcase__row">
        {(['accent', 'success', 'warning'] as const).map((tone) => (
          <Chip key={tone} tone={tone}>
            {tone}
          </Chip>
        ))}
      </div>
      <p>
        The three semantic chip tones do not map the 20 domain-label colors.
      </p>
      {(['error', 'warning', 'success'] as const).map((tone) => (
        <Banner key={tone} tone={tone} title={`${tone} banner`}>
          Caller-provided message.
        </Banner>
      ))}
      <div className="ds-showcase__row">
        <Checkbox
          label="Interactive checkbox"
          checked={checked}
          onChange={(event) => setChecked(event.target.checked)}
        />
        <Checkbox label="Checked checkbox" checked readOnly />
        <Checkbox label="Disabled checkbox" checked disabled />
      </div>
      <NavigationItem
        href="#navigation-example"
        leading={<Icon icon={BoardIcon} />}
      >
        Default navigation item
      </NavigationItem>
      <NavigationItem
        href="#navigation-example"
        isSelected
        leading={<Icon icon={BoardIcon} />}
      >
        Selected navigation label long enough to demonstrate single-line
        ellipsis when its container narrows
      </NavigationItem>
      <div className="ds-showcase__row">
        <Icon icon={BoardIcon} tone="primary" label="Board" />
        <Icon icon={EyeIcon} tone="muted" label="Eye" />
        <Icon icon={WarningIcon} tone="danger" label="Warning" />
        <Icon icon={CloseIcon} tone="muted" label="Close" />
        <IconButton icon={CloseIcon} label="Close example" variant="text" />
      </div>
      {(['line', 'short', 'row', 'task'] as const).map((shape) => (
        <Skeleton key={shape} shape={shape} />
      ))}
      <div className="ds-showcase__row">
        {(['success', 'error'] as const).map((tone) => (
          <Button
            key={tone}
            onClick={() =>
              setToast({
                id: String(++sequence.current),
                tone,
                message: `${tone} toast example`,
              })
            }
          >
            Show {tone} toast
          </Button>
        ))}
      </div>
      <Toast
        toast={toast}
        closeLabel="Close notification"
        onDismiss={(id) =>
          setToast((current) => (current?.id === id ? null : current))
        }
      />
    </section>
  )
}

export function ComponentShowcaseScreen() {
  return (
    <div className="ds-showcase text-body-default">
      <h1 className="text-heading-page">Atlante component showcase</h1>
      <p>
        Development only. Uses the active system theme. Hover, press, and Tab
        through controls to inspect interactive states; change browser text size
        and reduced motion to inspect preferences.
      </p>
      <section className="ds-showcase__section">
        <h2 className="text-heading-section">Typography</h2>
        {[
          'caption-default',
          'metadata-default',
          'label-default',
          'body-default',
          'heading-section',
          'heading-page',
          'heading-panel',
          'heading-phone',
        ].map((role) => (
          <p key={role} className={`text-${role}`}>
            {role}
          </p>
        ))}
      </section>
      <section className="ds-showcase__section">
        <h2 className="text-heading-section">Buttons</h2>
        {(['compact', 'touch'] as const).map((size) => (
          <div className="ds-showcase__section" key={size}>
            <h3 className="text-label-default">{size}</h3>
            {(['primary', 'secondary', 'destructive', 'text'] as const).map(
              (variant) => (
                <div key={variant} className="ds-showcase__row">
                  <Button
                    size={size}
                    variant={variant}
                    leading={<Icon icon={BoardIcon} />}
                  >
                    {variant}
                  </Button>
                  <Button size={size} variant={variant} disabled>
                    {variant} disabled
                  </Button>
                  <Button size={size} variant={variant} isLoading>
                    {variant} loading
                  </Button>
                </div>
              ),
            )}
          </div>
        ))}
      </section>
      <FieldExamples />
      <FeedbackExamples />
      <OverlayExamples />
    </div>
  )
}
