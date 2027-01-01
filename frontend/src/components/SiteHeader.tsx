import { NavLink, useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import { NotificationBell } from './NotificationBell'
import { ProfileMenu } from './shell/ProfileMenu'
import { ButtonLink } from './ui/Button'

const linkClass = ({ isActive }: { isActive: boolean }) =>
  `text-sm transition-colors ${
    isActive ? 'font-semibold text-ink' : 'font-medium text-on-surface-variant hover:text-ink'
  }`

export function SiteHeader() {
  const { user, loading, logout } = useAuth()
  const navigate = useNavigate()

  const onLogout = async () => {
    await logout()
    navigate('/')
  }

  return (
    <header className="w-full border-b border-hairline bg-canvas/95 backdrop-blur-sm">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-4 px-4 lg:px-8">
        <NavLink to="/" className="flex h-14 shrink-0 items-center" aria-label="Rightly home">
          <img
            src="/rightly-wordmark.png"
            alt="Rightly — legal and mental health support"
            width={616}
            height={224}
            className="block h-12 w-auto object-contain"
          />
        </NavLink>

        <nav className="hidden items-center gap-6 md:flex" aria-label="Primary">
          <NavLink to="/" className={linkClass} end>
            Home
          </NavLink>
          <NavLink to="/directory" className={linkClass}>
            Find support
          </NavLink>
          <NavLink to="/emergency" className={linkClass}>
            Emergency
          </NavLink>
        </nav>

        <div className="flex items-center gap-3">
          {loading ? (
            <span className="h-9 w-20 animate-pulse rounded-default bg-panel" aria-hidden />
          ) : user ? (
            <>
              <NotificationBell />
              <ProfileMenu
                name={user.fullName}
                email={user.email ?? user.phone}
                showProfileEdit={user.role === 'LAWYER' || user.role === 'PSYCHIATRIST'}
                onLogout={() => void onLogout()}
              />
            </>
          ) : (
            <>
              <NavLink
                to="/login"
                className="px-2 py-2 text-sm font-medium text-on-surface-variant transition-colors hover:text-ink"
              >
                Log in
              </NavLink>
              <ButtonLink to="/register" arrow className="py-2 text-xs sm:text-sm">
                Get started
              </ButtonLink>
            </>
          )}
        </div>
      </div>
    </header>
  )
}
