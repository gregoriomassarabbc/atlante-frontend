import { QueryClientProvider } from '@tanstack/react-query'
import { RouterProvider } from '@tanstack/react-router'
import { I18nextProvider } from 'react-i18next'
import { createQueryClient } from './app/queryClient'
import { createAppRouter } from './app/router'
import { createI18n } from './core/i18n/createI18n'

const i18n = await createI18n()
const queryClient = createQueryClient()
const router = createAppRouter(queryClient)

function App() {
  return (
    <I18nextProvider i18n={i18n}>
      <QueryClientProvider client={queryClient}>
        <RouterProvider router={router} />
      </QueryClientProvider>
    </I18nextProvider>
  )
}

export default App
