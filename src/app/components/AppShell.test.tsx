import { render, screen, within } from '@testing-library/react'
import { expect, it } from 'vitest'
import { AppShell } from './AppShell'

it('renders inert child content and identifies the supplied active section', () => {
  render(
    <AppShell activeSection="labels">
      <p>Fixture content</p>
    </AppShell>,
  )
  expect(
    within(screen.getByRole('main')).getByText('Fixture content'),
  ).toBeTruthy()
  expect(
    screen
      .getByRole('navigation', { name: 'Main navigation' })
      .querySelector('[aria-current="page"]')?.textContent,
  ).toBe('Labels')
})
