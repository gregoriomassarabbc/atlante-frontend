import type { ComponentProps } from 'react'
import { Icon } from './Icon'
import { CheckmarkIcon } from './icons/CheckmarkIcon'
import './primitives.css'

type CheckboxProps = Omit<
  ComponentProps<'input'>,
  'type' | 'defaultChecked' | 'aria-label'
> & {
  checked: boolean
  label: string
}

export function Checkbox({ label, className, ...props }: CheckboxProps) {
  if (!label.trim()) throw new Error('Checkboxes require an accessible name')
  return (
    <label className={`ds-checkbox ${className ?? ''}`}>
      <input {...props} type="checkbox" aria-label={label} />
      <Icon icon={CheckmarkIcon} className="ds-checkbox__mark" />
    </label>
  )
}
