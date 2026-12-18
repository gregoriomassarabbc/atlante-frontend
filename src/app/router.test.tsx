import {
  QueryClientProvider,
  queryOptions,
  useSuspenseQuery,
} from '@tanstack/react-query'
import {
  createMemoryHistory,
  createRootRouteWithContext,
  createRoute,
  createRouter,
  Outlet,
  RouterProvider,
} from '@tanstack/react-router'
import { render, screen } from '@testing-library/react'
import { expect, it } from 'vitest'
import { createQueryClient } from './queryClient'
import { createAppRouter } from './router'
import type { RouterContext } from './router'

it('boots the application route through the configured router and provider', async () => {
  const queryClient = createQueryClient()
  const router = createAppRouter(
    queryClient,
    createMemoryHistory({ initialEntries: ['/'] }),
  )
  render(
    <QueryClientProvider client={queryClient}>
      <RouterProvider router={router} />
    </QueryClientProvider>,
  )
  expect(await screen.findByRole('main')).toBeTruthy()
  expect(router.state.location.pathname).toBe('/')
})

it('renders the component showcase through its development-only route', async () => {
  const queryClient = createQueryClient()
  const router = createAppRouter(
    queryClient,
    createMemoryHistory({ initialEntries: ['/__design-system'] }),
  )
  render(
    <QueryClientProvider client={queryClient}>
      <RouterProvider router={router} />
    </QueryClientProvider>,
  )
  expect(
    await screen.findByRole('heading', { name: 'Atlante component showcase' }),
  ).toBeTruthy()
})

it('shares the query client between a fixture route loader and its consumer', async () => {
  const queryClient = createQueryClient()
  let fetchCount = 0
  const fixture = queryOptions({
    queryKey: ['fixture'],
    queryFn: () => {
      fetchCount++
      return 'Fixture data'
    },
    staleTime: Infinity,
  })
  function Fixture() {
    return <p>{useSuspenseQuery(fixture).data}</p>
  }
  const root = createRootRouteWithContext<RouterContext>()({
    component: Outlet,
  })
  const child = createRoute({
    getParentRoute: () => root,
    path: '/',
    loader: ({ context }) => context.queryClient.ensureQueryData(fixture),
    component: Fixture,
  })
  const router = createRouter({
    routeTree: root.addChildren([child]),
    history: createMemoryHistory({ initialEntries: ['/'] }),
    context: { queryClient },
  })
  render(
    <QueryClientProvider client={queryClient}>
      <RouterProvider router={router} />
    </QueryClientProvider>,
  )
  expect(await screen.findByText('Fixture data')).toBeTruthy()
  expect(queryClient.getQueryData(fixture.queryKey)).toBe('Fixture data')
  expect(fetchCount).toBe(1)
})
