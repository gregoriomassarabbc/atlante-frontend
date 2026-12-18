import { Button } from './Button'
import type { ButtonProps } from './Button'
import { Icon } from './Icon'
import type { SvgIcon } from './Icon'

type IconButtonProps = Omit<
  ButtonProps,
  'children' | 'leading' | 'aria-label'
> & {
  icon: SvgIcon
  label: string
}

export function IconButton({ icon, label, ...props }: IconButtonProps) {
  if (!label.trim())
    throw new Error('Icon-only controls require an accessible name')
  return (
    <Button {...props} aria-label={label}>
      <Icon icon={icon} />
    </Button>
  )
}
