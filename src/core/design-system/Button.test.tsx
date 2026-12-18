import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { expect, it, vi } from 'vitest'
import { Button } from './Button'
import { IconButton } from './IconButton'
import { CloseIcon } from './icons/CloseIcon'

it('defaults to Compact and permits an explicit Touch size', () => {
  const { rerender } = render(<Button>Save</Button>)
  const button = screen.getByRole('button', { name: 'Save' })
  expect(button.getAttribute('data-size')).toBe('compact')
  expect(button.getAttribute('type')).toBe('button')
  rerender(<Button size="touch">Save</Button>)
  expect(button.getAttribute('data-size')).toBe('touch')
})

it('blocks activation while loading and restores it when loading ends', async () => {
  const user = userEvent.setup()
  const onClick = vi.fn()
  const { rerender } = render(
    <Button isLoading onClick={onClick} leading={<span>Leading</span>}>
      Save
    </Button>,
  )
  const button = screen.getByRole('button', { name: 'Save' })
  expect(button.getAttribute('aria-busy')).toBe('true')
  expect(button.querySelector('.ds-spinner')).not.toBeNull()
  expect(screen.queryByText('Leading')).toBeNull()
  await user.click(button)
  button.click()
  await user.keyboard('{Enter} ')
  expect(onClick).not.toHaveBeenCalled()
  rerender(<Button onClick={onClick}>Save</Button>)
  await user.tab()
  expect(document.activeElement).toBe(button)
  await user.keyboard('{Enter}')
  expect(onClick).toHaveBeenCalledTimes(1)
})

it('does not activate a disabled button after loading ends', async () => {
  const user = userEvent.setup()
  const onClick = vi.fn()
  render(
    <Button disabled onClick={onClick}>
      Save
    </Button>,
  )
  await user.click(screen.getByRole('button', { name: 'Save' }))
  expect(onClick).not.toHaveBeenCalled()
})

it('guards implicit and programmatic form resubmission while loading', async () => {
  const user = userEvent.setup()
  const submitted = vi.fn((event) => event.preventDefault())
  const { rerender } = render(
    <form onSubmit={submitted} aria-label="Edit">
      <input aria-label="Title" />
      <Button type="submit" isLoading>
        Save
      </Button>
    </form>,
  )
  await user.type(
    screen.getByRole('textbox', { name: 'Title' }),
    'title{Enter}',
  )
  const form = screen.getByRole('form', { name: 'Edit' }) as HTMLFormElement
  form.requestSubmit()
  expect(submitted).not.toHaveBeenCalled()
  rerender(
    <form onSubmit={submitted} aria-label="Edit">
      <input aria-label="Title" />
      <Button type="submit">Save</Button>
    </form>,
  )
  await user.type(screen.getByRole('textbox', { name: 'Title' }), '{Enter}')
  expect(submitted).toHaveBeenCalledTimes(1)
})

it('takes the accessible icon-only control name from its caller', () => {
  render(<IconButton icon={CloseIcon} label="Chiudi" />)
  const button = screen.getByRole('button', { name: 'Chiudi' })
  expect(button.querySelector('svg')?.getAttribute('aria-hidden')).toBe('true')
  expect(screen.queryByRole('img')).toBeNull()
})
