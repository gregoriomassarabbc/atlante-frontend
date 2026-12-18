import { act, within } from '@testing-library/react'
import { useTranslation } from 'react-i18next'
import { expect, it } from 'vitest'
import { renderWithI18n } from './renderWithI18n'

function TranslationProbe() {
  const { t, ready } = useTranslation(['common', 'import-export'])
  if (!ready) return <p>Translations not ready</p>
  return (
    <section>
      <button>{t('cancel')}</button>
      <h1>{t('import-export:actions.export')}</h1>
    </section>
  )
}

it('renders translated consumers immediately with an initialized provider', async () => {
  const view = await renderWithI18n(<TranslationProbe />)

  expect(
    within(view.container).getByRole('button', { name: 'Cancel' }),
  ).toBeTruthy()
  expect(
    within(view.container).getByRole('heading', { name: 'Export' }),
  ).toBeTruthy()
})

it('keeps resource and language mutations inside their own test provider', async () => {
  const first = await renderWithI18n(<TranslationProbe />)
  await act(async () => {
    first.i18n.addResource('en', 'common', 'cancel', 'Changed English')
    await first.i18n.init({
      resources: { fr: { common: { cancel: 'First provider only' } } },
      lng: 'fr',
      fallbackLng: 'fr',
      supportedLngs: ['fr'],
    })
  })

  const second = await renderWithI18n(<TranslationProbe />)

  expect(
    within(first.container).getByRole('button', {
      name: 'First provider only',
    }),
  ).toBeTruthy()
  expect(
    within(second.container).getByRole('button', { name: 'Cancel' }),
  ).toBeTruthy()
  expect(second.i18n.resolvedLanguage).toBe('en')
})
