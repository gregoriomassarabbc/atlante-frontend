import {
  act,
  configure,
  getConfig,
  render,
  screen,
} from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterEach, beforeEach, expect, it, vi } from 'vitest'
import { Toast } from './Toast'

const asyncWrapper = getConfig().asyncWrapper
beforeEach(() => {
  vi.useFakeTimers()
  vi.spyOn(document, 'hasFocus').mockReturnValue(true)
  configure({ asyncWrapper: async (callback) => callback() })
})
afterEach(() => {
  configure({ asyncWrapper })
  vi.useRealTimers()
  vi.restoreAllMocks()
})
const success = { id: 'one', tone: 'success', message: 'Saved' } as const

it('expires success after four seconds but leaves error toasts persistent', () => {
  const onDismiss = vi.fn()
  const { rerender } = render(
    <Toast
      toast={success}
      onDismiss={onDismiss}
      closeLabel="Close notification"
    />,
  )
  act(() => vi.advanceTimersByTime(3999))
  expect(onDismiss).not.toHaveBeenCalled()
  act(() => vi.advanceTimersByTime(1))
  expect(onDismiss).toHaveBeenCalledExactlyOnceWith('one')
  onDismiss.mockClear()
  rerender(
    <Toast
      toast={{ ...success, id: 'error', tone: 'error' }}
      onDismiss={onDismiss}
      closeLabel="Close notification"
    />,
  )
  act(() => vi.advanceTimersByTime(60000))
  expect(screen.getByRole('alert').textContent).toContain('Saved')
  expect(onDismiss).not.toHaveBeenCalled()
})

it('pauses overlapping hover, keyboard focus, and window blur without resetting remaining time', async () => {
  const user = userEvent.setup({ advanceTimers: vi.advanceTimersByTime })
  const onDismiss = vi.fn()
  render(
    <>
      <Toast
        toast={success}
        onDismiss={onDismiss}
        closeLabel="Close notification"
      />
      <button>Outside</button>
    </>,
  )
  act(() => vi.advanceTimersByTime(1000))
  await user.hover(screen.getByRole('status'))
  await user.tab()
  act(() => window.dispatchEvent(new Event('blur')))
  act(() => vi.advanceTimersByTime(10000))
  await user.unhover(screen.getByRole('status'))
  await user.tab()
  act(() => vi.advanceTimersByTime(10000))
  expect(onDismiss).not.toHaveBeenCalled()
  act(() => window.dispatchEvent(new Event('focus')))
  act(() => vi.advanceTimersByTime(2999))
  expect(onDismiss).not.toHaveBeenCalled()
  act(() => vi.advanceTimersByTime(1))
  expect(onDismiss).toHaveBeenCalledExactlyOnceWith('one')
})

it('cancels the old lifetime on replacement and removal', () => {
  const onDismiss = vi.fn()
  const { rerender } = render(
    <Toast toast={success} onDismiss={onDismiss} closeLabel="Close" />,
  )
  act(() => vi.advanceTimersByTime(3000))
  rerender(
    <Toast
      toast={{ ...success, id: 'two', message: 'New notification' }}
      onDismiss={onDismiss}
      closeLabel="Close"
    />,
  )
  expect(screen.getAllByRole('status')).toHaveLength(1)
  expect(screen.queryByText('Saved')).toBeNull()
  act(() => vi.advanceTimersByTime(3999))
  expect(onDismiss).not.toHaveBeenCalled()
  act(() => vi.advanceTimersByTime(1))
  expect(onDismiss).toHaveBeenCalledExactlyOnceWith('two')
  onDismiss.mockClear()
  rerender(
    <Toast
      toast={{ ...success, id: 'three' }}
      onDismiss={onDismiss}
      closeLabel="Close"
    />,
  )
  act(() => vi.advanceTimersByTime(1000))
  rerender(<Toast toast={null} onDismiss={onDismiss} closeLabel="Close" />)
  act(() => vi.advanceTimersByTime(10000))
  expect(onDismiss).not.toHaveBeenCalled()
})

it('supports caller-named close controls and rightward swipe dismissal', async () => {
  const user = userEvent.setup({ advanceTimers: vi.advanceTimersByTime })
  const onDismiss = vi.fn()
  render(
    <Toast
      toast={{ ...success, tone: 'error' }}
      onDismiss={onDismiss}
      closeLabel="Chiudi"
    />,
  )
  await user.click(screen.getByRole('button', { name: 'Chiudi' }))
  expect(onDismiss).toHaveBeenCalledExactlyOnceWith('one')
  onDismiss.mockClear()
  for (const [x, y] of [
    [-100, 12],
    [12, 100],
    [49, 10],
  ]) {
    await user.pointer([
      {
        target: screen.getByRole('alert'),
        coords: { clientX: 10, clientY: 10 },
        keys: '[MouseLeft>]',
      },
      {
        target: screen.getByRole('alert'),
        coords: { clientX: x, clientY: y },
        keys: '[/MouseLeft]',
      },
    ])
    expect(onDismiss).not.toHaveBeenCalled()
  }
  await user.pointer([
    {
      target: screen.getByRole('alert'),
      coords: { clientX: 10, clientY: 10 },
      keys: '[MouseLeft>]',
    },
    {
      target: screen.getByRole('alert'),
      coords: { clientX: 50, clientY: 12 },
      keys: '[/MouseLeft]',
    },
  ])
  expect(onDismiss).toHaveBeenCalledExactlyOnceWith('one')
})

it('finishes a swipe beyond the toast boundary without retaining a stale gesture', async () => {
  const user = userEvent.setup({ advanceTimers: vi.advanceTimersByTime })
  const onDismiss = vi.fn()
  render(
    <>
      <Toast
        toast={{ ...success, tone: 'error' }}
        onDismiss={onDismiss}
        closeLabel="Close"
      />
      <button>Outside toast</button>
    </>,
  )
  const toast = screen.getByRole('alert')
  const outside = screen.getByRole('button', { name: 'Outside toast' })
  await user.pointer([
    {
      target: toast,
      coords: { clientX: 10, clientY: 10 },
      keys: '[MouseLeft>]',
    },
    {
      target: outside,
      coords: { clientX: 100, clientY: 10 },
      keys: '[/MouseLeft]',
    },
  ])
  expect(onDismiss).toHaveBeenCalledExactlyOnceWith('one')
  onDismiss.mockClear()
  await user.pointer([
    {
      target: outside,
      coords: { clientX: 10, clientY: 10 },
      keys: '[MouseLeft>]',
    },
    {
      target: toast,
      coords: { clientX: 100, clientY: 10 },
      keys: '[/MouseLeft]',
    },
  ])
  expect(onDismiss).not.toHaveBeenCalled()
})
