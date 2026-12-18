import { expect, it } from 'vitest'
import { createI18n } from './createI18n'

it('initializes bundled common and transfer translations before returning', async () => {
  const i18n = await createI18n()

  expect(i18n.isInitialized).toBe(true)
  expect(i18n.t('common:cancel')).toBe('Cancel')
  expect(i18n.t('import-export:actions.import')).toBe('Import')
  expect(i18n.t('import-export:actions.export')).toBe('Export')
})

it('keeps English active regardless of browser language and falls back without a service', async () => {
  const i18n = await createI18n()

  expect(i18n.resolvedLanguage).toBe('en')
  await i18n.changeLanguage('fr')
  expect(i18n.resolvedLanguage).toBe('en')
  expect(i18n.t('common:cancel')).toBe('Cancel')
})

it('derives namespace and key types from the resources', async () => {
  const i18n = await createI18n()

  // @ts-expect-error Unknown resource key must fail typecheck.
  i18n.t('common:missingKey')
  // @ts-expect-error Unknown transfer key must fail typecheck.
  i18n.t('import-export:actions.missingKey')
  // @ts-expect-error Unknown namespace must fail typecheck.
  i18n.t('missing:cancel')
})
