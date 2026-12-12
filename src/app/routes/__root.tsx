import { createRootRouteWithContext, Outlet } from '@tanstack/react-router'
import { AppShell } from '../components/AppShell'
import type { RouterContext } from '../router'

export const Route = createRootRouteWithContext<RouterContext>()({
  component: Root,
})

function Root() {
  return (
    <AppShell activeSection="boards">
      <Outlet />
    </AppShell>
  )
}
