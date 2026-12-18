import { render, screen } from '@testing-library/react'
import { expect, it } from 'vitest'
import { Banner } from './Banner'
import { Chip } from './Chip'
import { NavigationItem } from './NavigationItem'
import { Icon } from './Icon'
import { BoardIcon } from './icons/BoardIcon'

it('keeps semantic chips distinct from domain colors', () => {
  render(<Chip tone="warning">Needs review</Chip>)
  expect(
    screen
      .getByText('Needs review')
      .closest('[data-tone]')
      ?.getAttribute('data-tone'),
  ).toBe('warning')
  // @ts-expect-error Domain-label identifiers are not semantic chip tones.
  expect(() => Chip({ tone: 'red', children: 'Domain color' })).toThrow()
})

it('announces caller-supplied feedback without introducing feature text', () => {
  render(
    <Banner tone="error" title="Unable to save">
      Try again later.
    </Banner>,
  )
  const alert = screen.getByRole('alert')
  expect(alert.textContent).toBe('Unable to saveTry again later.')
})

it('keeps navigation as a link and exposes the caller-selected page', () => {
  const { rerender } = render(
    <NavigationItem href="/fixture" isSelected>
      Workspace
    </NavigationItem>,
  )
  const link = screen.getByRole('link', { name: 'Workspace' })
  expect(link.getAttribute('href')).toBe('/fixture')
  expect(link.getAttribute('aria-current')).toBe('page')
  rerender(<NavigationItem href="/fixture">Workspace</NavigationItem>)
  expect(link.getAttribute('aria-current')).toBeNull()
})

it('hides decorative icons and names standalone informative icons', () => {
  const { rerender } = render(<Icon icon={BoardIcon} />)
  expect(screen.queryByRole('img')).toBeNull()
  rerender(<Icon icon={BoardIcon} label="Board layout" />)
  expect(screen.getByRole('img', { name: 'Board layout' })).toBeTruthy()
})
