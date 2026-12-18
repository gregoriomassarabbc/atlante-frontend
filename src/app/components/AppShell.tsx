import type { ReactNode } from 'react'
import boardGlyphDark from '../assets/board-glyph-dark.svg'
import boardGlyphLight from '../assets/board-glyph-light.svg'
import '../app-shell.css'

export type AppShellSection = 'boards' | 'board' | 'labels' | 'account'

type AppShellProps = {
  activeSection: AppShellSection
  children: ReactNode
}

const sidebarItems = [
  { section: 'boards', label: 'All boards' },
  { section: 'board', label: 'Board' },
  { section: 'labels', label: 'Shared labels' },
] as const satisfies ReadonlyArray<{
  section: AppShellSection
  label: string
}>

const phoneItems = [
  { section: 'boards', label: 'Boards' },
  { section: 'board', label: 'Board' },
  { section: 'labels', label: 'Labels' },
  { section: 'account', label: 'Account' },
] as const satisfies ReadonlyArray<{
  section: AppShellSection
  label: string
}>

const sectionLabels: Record<AppShellSection, string> = {
  boards: 'All boards',
  board: 'Board',
  labels: 'Shared labels',
  account: 'Account',
}

function BoardGlyph() {
  return (
    <picture className="app-shell__icon">
      <source media="(prefers-color-scheme: dark)" srcSet={boardGlyphDark} />
      <img src={boardGlyphLight} alt="" aria-hidden="true" />
    </picture>
  )
}

export function AppShell({ activeSection, children }: AppShellProps) {
  return (
    <div className="app-shell" data-active-section={activeSection}>
      <aside className="app-shell__sidebar" aria-label="Workspace">
        <div className="app-shell__brand text-label-default">
          <BoardGlyph />
          <span className="app-shell__brand-name">Atlante</span>
        </div>
        <nav
          className="app-shell__workspace-nav"
          aria-label="Workspace navigation"
        >
          <span className="app-shell__nav-heading text-metadata-default">
            TEAM WORKSPACE
          </span>
          <ul className="app-shell__nav-list">
            {sidebarItems.map(({ section, label }) => (
              <li
                className="app-shell__nav-item"
                key={section}
                aria-current={activeSection === section ? 'page' : undefined}
              >
                <BoardGlyph />
                <span className="app-shell__nav-label text-label-default">
                  {label}
                </span>
              </li>
            ))}
          </ul>
        </nav>
      </aside>

      <div className="app-shell__main">
        <header className="app-shell__header">
          <div className="app-shell__brand app-shell__mobile-brand text-label-default">
            <BoardGlyph />
            <span className="app-shell__brand-name">Atlante</span>
          </div>
          <p className="app-shell__breadcrumb text-body-default">
            <span>Workspace</span>
            <span aria-hidden="true">/</span>
            <span>{sectionLabels[activeSection]}</span>
          </p>
        </header>

        <main className="app-shell__content">{children}</main>

        <nav className="app-shell__phone-nav" aria-label="Main navigation">
          <ul className="app-shell__phone-nav-list">
            {phoneItems.map(({ section, label }) => (
              <li
                className="app-shell__phone-nav-item text-caption-default"
                key={section}
                aria-current={activeSection === section ? 'page' : undefined}
              >
                <BoardGlyph />
                <span>{label}</span>
              </li>
            ))}
          </ul>
        </nav>
      </div>
    </div>
  )
}
