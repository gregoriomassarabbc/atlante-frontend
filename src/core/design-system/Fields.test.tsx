import { useState } from 'react'
import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { expect, it } from 'vitest'
import { TextField } from './TextField'
import { MultilineField } from './MultilineField'

it('preserves caller-owned text including spaces and composed Unicode', async () => {
  const user = userEvent.setup()
  function Fixture() {
    const [value, setValue] = useState('  e\u0301 ')
    return (
      <TextField
        label="Name"
        value={value}
        onChange={(event) => setValue(event.target.value)}
      />
    )
  }
  render(<Fixture />)
  const field = screen.getByRole('textbox', {
    name: 'Name',
  }) as HTMLInputElement
  expect(field.value).toBe('  e\u0301 ')
  await user.type(field, ' more ')
  expect(field.value).toBe('  e\u0301  more ')
  expect(field.getAttribute('aria-invalid')).toBeNull()
})

it('links caller-provided validation text and preserves existing descriptions', () => {
  render(
    <>
      <p id="context">Context</p>
      <TextField
        label="Email"
        value=""
        readOnly
        isError
        message="Email is required"
        aria-describedby="context"
      />
    </>,
  )
  const field = screen.getByRole('textbox', { name: 'Email' })
  expect(field.getAttribute('aria-invalid')).toBe('true')
  const descriptions = field.getAttribute('aria-describedby')!.split(' ')
  expect(
    descriptions.map((id) => document.getElementById(id)?.textContent),
  ).toEqual(['Context', 'Email is required'])
})

it('shows save failure state without altering a supplied multiline value', () => {
  const { rerender } = render(
    <MultilineField
      label="Description"
      value={'first\nsecond'}
      readOnly
      isError
      message="Could not save"
      kind="description"
    />,
  )
  const field = screen.getByRole('textbox', {
    name: 'Description',
  }) as HTMLTextAreaElement
  expect(field.value).toBe('first\nsecond')
  expect(field.getAttribute('aria-invalid')).toBe('true')
  expect(screen.getByText('Could not save')).toBeTruthy()
  rerender(
    <MultilineField
      label="Description"
      value="Restored"
      readOnly
      kind="description"
    />,
  )
  expect(field.value).toBe('Restored')
  expect(field.getAttribute('aria-invalid')).toBeNull()
  expect(screen.queryByText('Could not save')).toBeNull()
})
