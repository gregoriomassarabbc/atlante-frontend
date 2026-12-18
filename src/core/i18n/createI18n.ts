import { createInstance } from 'i18next'
import { resources } from './resources'

export async function createI18n() {
  const instance = createInstance()
  await instance.init({
    resources: structuredClone(resources),
    lng: 'en',
    fallbackLng: 'en',
    supportedLngs: ['en'],
    defaultNS: 'common',
    ns: ['common', 'import-export'],
    interpolation: { escapeValue: false },
  })
  return instance
}
