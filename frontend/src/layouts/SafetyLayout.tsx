import { Outlet, useLocation } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import { useQuickExit } from '../hooks/useQuickExit'
import { CrisisBar } from '../components/CrisisBar'
import { SiteFooter } from '../components/SiteFooter'
import { SiteHeader } from '../components/SiteHeader'
import { WorkspaceShell } from '../components/shell/WorkspaceShell'

function isFocusedRoute(pathname: string) {
  return (
    pathname.startsWith('/call/') ||
    pathname === '/emergency' ||
    pathname === '/sos'
  )
}

export function SafetyLayout() {
  useQuickExit()
  const { user, loading } = useAuth()
  const { pathname } = useLocation()

  const useWorkspace = !loading && Boolean(user) && !isFocusedRoute(pathname)

  return (
    <div className="min-h-screen bg-canvas">
      <CrisisBar />

      {useWorkspace ? (
        <WorkspaceShell>
          <Outlet />
        </WorkspaceShell>
      ) : (
        <>
          <div className="fixed top-0 right-0 left-0 z-40">
            <SiteHeader />
          </div>
          <div className="flex min-h-screen flex-col pt-16">
            <main className="flex flex-1 flex-col">
              <Outlet />
            </main>
            <SiteFooter />
          </div>
        </>
      )}
    </div>
  )
}
