import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { expect, it, vi } from 'vitest'
import { Checkbox } from './Checkbox'

it('renders caller-controlled selection and supports keyboard changes', async () => {
  const user = userEvent.setup()
  const onChange = vi.fn()
  const { rerender } = render(
    <Checkbox checked={false} onChange={onChange} label="Select option" />,
  )
  const checkbox = screen.getByRole<HTMLInputElement>('checkbox', {
    name: 'Select option',
  })
  expect(checkbox.checked).toBe(false)
  await user.tab()
  expect(document.activeElement).toBe(checkbox)
  await user.keyboard(' ')
  expect(onChange).toHaveBeenCalledOnce()
  expect(checkbox.checked).toBe(false)
  rerender(<Checkbox checked onChange={onChange} label="Select option" />)
  expect(checkbox.checked).toBe(true)
})

it('does not activate when disabled or duplicate the accessible name with its mark', async () => {
  const user = userEvent.setup()
  const onChange = vi.fn()
  render(<Checkbox checked disabled onChange={onChange} label="Sélectionner" />)
  await user.click(screen.getByRole('checkbox', { name: 'Sélectionner' }))
  expect(onChange).not.toHaveBeenCalled()
  expect(screen.queryByRole('img')).toBeNull()
})
