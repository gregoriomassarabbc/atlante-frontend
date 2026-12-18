import { readFileSync } from 'node:fs'
import { dirname, resolve } from 'node:path'
import { render, screen, within } from '@testing-library/react'
import { expect, it } from 'vitest'
import { AppShell } from './AppShell'

const stylesheet = resolve('src/app/app-shell.css')
const shellStyles = readFileSync(stylesheet, 'utf8').replace(
  /@import ['"]([^'"]+)['"];/g,
  (_statement: string, path: string) =>
    readFileSync(resolve(dirname(stylesheet), path), 'utf8'),
)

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

it.each([
  {
    mode: 'phone',
    width: 390,
    samples: [
      ['.app-shell__mobile-brand', 12, 16],
      ['.app-shell__phone-nav-item', 10, 15],
    ],
  },
  {
    mode: 'desktop',
    width: 1200,
    samples: [
      ['.app-shell__sidebar .app-shell__brand', 12, 16],
      ['.app-shell__breadcrumb', 14, 21],
      ['.app-shell__nav-heading', 11, 16],
      ['.app-shell__nav-label', 12, 16],
    ],
  },
] as const)(
  'scales $mode shell text and line boxes with the browser default font',
  ({ width, samples }) => {
    const iframe = document.createElement('iframe')
    iframe.width = String(width)
    document.body.append(iframe)
    const frame = iframe.contentWindow!
    const documentInFrame = iframe.contentDocument!
    const style = documentInFrame.createElement('style')
    style.textContent = shellStyles
    documentInFrame.head.append(style)
    const { unmount } = render(
      <AppShell activeSection="boards">Fixture</AppShell>,
      {
        container: documentInFrame.body,
      },
    )
    try {
      for (const [defaultSize, scale] of [
        [16, 1],
        [24, 1.5],
        [48, 3],
      ] as const) {
        documentInFrame.documentElement.style.fontSize = `${defaultSize}px`
        for (const [selector, font, line] of samples) {
          const element = documentInFrame.querySelector(selector)!
          const computed = frame.getComputedStyle(element)
          expect(parseFloat(computed.fontSize), selector).toBeCloseTo(
            font * scale,
          )
          expect(parseFloat(computed.lineHeight), selector).toBeCloseTo(
            line * scale,
          )
        }
      }
      const labels = documentInFrame.querySelectorAll(
        width < 780
          ? '.app-shell__phone-nav-item > span'
          : '.app-shell__nav-heading, .app-shell__nav-label',
      )
      for (const label of labels) {
        const computed = frame.getComputedStyle(label)
        expect(computed.overflow).toBe('hidden')
        expect(computed.textOverflow).toBe('ellipsis')
      }
    } finally {
      unmount()
      iframe.remove()
    }
  },
)
