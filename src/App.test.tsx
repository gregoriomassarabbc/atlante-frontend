import { useQueryClient } from '@tanstack/react-query'
import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { useContext } from 'react'
import { I18nContext, useTranslation } from 'react-i18next'
import { expect, it, vi } from 'vitest'
import App from './App'
import { Route } from './app/routes/__root'

function TranslationProbe() {
  const translation = useContext(I18nContext)
  useQueryClient()
  if (!translation) return <p>Missing translation provider</p>

  return <TranslatedContent />
}

function TranslatedContent() {
  const { t, i18n } = useTranslation(['import-export', 'common'])
  return (
    <main>
      <h1>{t('actions.import')}</h1>
      <button onClick={() => void i18n.changeLanguage('fr')}>
        {t('common:cancel')}
      </button>
    </main>
  )
}

it('boots the app with initialized bundled translations and English fallback', async () => {
  const originalComponent = Route.options.component
  const scrollTo = vi.spyOn(window, 'scrollTo').mockImplementation(() => {})
  const fetch = vi.spyOn(globalThis, 'fetch')
  Route.update({ component: TranslationProbe })
  const user = userEvent.setup()

  try {
    render(<App />)
    expect(await screen.findByRole('heading', { name: 'Import' })).toBeTruthy()
    await user.click(screen.getByRole('button', { name: 'Cancel' }))
    expect(screen.getByRole('heading', { name: 'Import' })).toBeTruthy()
    expect(fetch).not.toHaveBeenCalled()
  } finally {
    Route.update({ component: originalComponent })
    scrollTo.mockRestore()
    fetch.mockRestore()
  }
})
