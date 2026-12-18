import {
  createRoute,
  createRouter,
  lazyRouteComponent,
  type RouterHistory,
} from '@tanstack/react-router'
import type { QueryClient } from '@tanstack/react-query'
import { routeTree } from './routeTree.gen'

export type RouterContext = { queryClient: QueryClient }

export function createAppRouter(
  queryClient: QueryClient,
  history?: RouterHistory,
) {
  if (import.meta.env.DEV) {
    const showcase = createRoute({
      getParentRoute: () => routeTree,
      path: '/__design-system',
      component: lazyRouteComponent(
        () => import('./dev/ComponentShowcaseScreen'),
        'ComponentShowcaseScreen',
      ),
    })
    const applicationRoutes = Object.values(routeTree.children ?? {}).filter(
      (route) => route.options.path !== '/__design-system',
    )
    routeTree.addChildren([...applicationRoutes, showcase])
  }
  return createRouter({
    routeTree,
    history,
    context: { queryClient },
    defaultPreload: 'intent',
    defaultPreloadStaleTime: 0,
  })
}

declare module '@tanstack/react-router' {
  interface Register {
    router: ReturnType<typeof createAppRouter>
  }
}
