import common from './locales/en/common.json'
import importExport from './locales/en/import-export.json'

export const resources = {
  en: {
    common,
    'import-export': importExport,
  },
}

declare module 'i18next' {
  // Module augmentation requires an interface.
  interface CustomTypeOptions {
    defaultNS: 'common'
    strictKeyChecks: true
    resources: (typeof resources)['en']
  }
}
