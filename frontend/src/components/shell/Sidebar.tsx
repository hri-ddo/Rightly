import { NavLink } from 'react-router-dom'
import {
  BadgeCheck,
  Home,
  Lock,
  MessageSquare,
  ShieldAlert,
  Sparkles,
  Users,
  X,
  Search,
} from 'lucide-react'
import { HelpCard } from './HelpCard'

const NAV_ITEMS = [
  { to: '/', label: 'Dashboard', icon: Home, end: true },
  { to: '/directory', label: 'Find support', icon: Search },
  { to: '/threads', label: 'Messages', icon: MessageSquare },
  { to: '/assistant', label: 'AI assistant', icon: Sparkles },
  { to: '/community', label: 'Community', icon: Users },
  { to: '/vault', label: 'Evidence vault', icon: Lock },
  { to: '/verify', label: 'Verification', icon: BadgeCheck },
  { to: '/emergency', label: 'Safety & SOS', icon: ShieldAlert },
]

export function Sidebar({
  mobileOpen,
  onClose,
}: {
  mobileOpen: boolean
  onClose: () => void
}) {
  return (
    <>
      {mobileOpen ? (
        <div
          className="fixed inset-0 z-40 bg-ink/30 lg:hidden"
          onClick={onClose}
          aria-hidden
        />
      ) : null}

      <aside
        aria-label="Workspace navigation"
        className={`fixed top-0 bottom-0 left-0 z-40 flex w-60 flex-col border-r border-hairline bg-canvas px-4 pt-6 pb-5 transition-transform duration-200 lg:translate-x-0 ${
          mobileOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        <div className="flex items-center justify-between px-2">
          <NavLink
            to="/"
            onClick={onClose}
            className="font-display text-2xl font-bold tracking-tight text-ink"
          >
            Rightly
          </NavLink>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close navigation"
            className="flex h-8 w-8 items-center justify-center rounded-default text-on-surface-variant hover:bg-panel-soft lg:hidden"
          >
            <X className="h-4 w-4" aria-hidden />
          </button>
        </div>

        <nav className="mt-8 flex-1 space-y-1 overflow-y-auto" aria-label="Primary">
          {NAV_ITEMS.map(({ to, label, icon: Icon, end }) => (
            <NavLink
              key={to}
              to={to}
              end={end}
              onClick={onClose}
              className={({ isActive }) =>
                `group flex items-center gap-3 rounded-default px-2.5 py-2 text-sm transition-colors ${
                  isActive
                    ? 'bg-accent-violet-soft/70 font-semibold text-ink'
                    : 'font-medium text-on-surface-variant hover:bg-panel-soft hover:text-ink'
                }`
              }
            >
              {({ isActive }) => (
                <>
                  <Icon
                    className={`h-[18px] w-[18px] shrink-0 transition-colors ${
                      isActive ? 'text-accent-violet-deep' : 'text-accent-violet/80 group-hover:text-accent-violet-deep'
                    }`}
                    strokeWidth={isActive ? 2.2 : 1.75}
                    aria-hidden
                  />
                  <span>{label}</span>
                </>
              )}
            </NavLink>
          ))}
        </nav>

        <div className="mt-6 pt-4">
          <HelpCard />
        </div>
      </aside>
    </>
  )
}
