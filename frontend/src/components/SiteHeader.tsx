import { useEffect, useId, useRef, useState } from 'react'
import { NavLink, useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import { NotificationBell } from './NotificationBell'
import { ButtonLink } from './ui/Button'

const linkClass = ({ isActive }: { isActive: boolean }) =>
  `border-b-2 py-1 text-sm font-medium transition-colors ${
    isActive
      ? 'border-primary-container text-inverse-on-surface font-semibold'
      : 'border-transparent text-inverse-on-surface/75 hover:text-inverse-on-surface'
  }`

function initials(name: string) {
  const cleaned = name.replace(/^(Adv\.|Dr\.)\s+/i, '').trim()
  const parts = cleaned.split(/\s+/).filter(Boolean)
  if (parts.length === 0) return '?'
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase()
  return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase()
}

export function SiteHeader() {
  const { user, loading, logout } = useAuth()
  const navigate = useNavigate()

  const onLogout = async () => {
    await logout()
    navigate('/')
  }

  return (
    <header className="w-full border-b-2 border-brand-crimson/80 bg-obsidian text-inverse-on-surface">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-4 px-4 lg:px-12">
        <NavLink to="/" className="flex items-center gap-3 focus-visible:outline-primary-container">
          <img
            src="/rightly-logo.png"
            alt="Rightly — Legal & Mental Health Support"
            className="h-10 w-auto object-contain"
          />
        </NavLink>

        <nav className="hidden items-center gap-6 lg:flex" aria-label="Primary">
          <NavLink to="/" className={linkClass} end>
            Home
          </NavLink>
          <NavLink to="/directory" className={linkClass}>
            Find support
          </NavLink>
        </nav>

        <div className="flex items-center gap-3">
          {loading ? (
            <span className="h-9 w-9 animate-pulse rounded-full bg-inverse-on-surface/10" aria-hidden />
          ) : user ? (
            <>
              <NotificationBell />
              <ProfileMenu
                name={user.fullName}
                showProfileEdit={user.role === 'LAWYER' || user.role === 'PSYCHIATRIST'}
                onLogout={() => void onLogout()}
              />
            </>
          ) : (
            <>
              <NavLink
                to="/login"
                className="hidden px-3 py-2 text-sm font-medium text-inverse-on-surface/85 hover:text-primary-container sm:inline"
              >
                Log In
              </NavLink>
              <ButtonLink to="/register">Get Started</ButtonLink>
            </>
          )}
        </div>
      </div>
    </header>
  )
}

function ProfileMenu({
  name,
  showProfileEdit,
  onLogout,
}: {
  name: string
  showProfileEdit: boolean
  onLogout: () => void
}) {
  const [open, setOpen] = useState(false)
  const rootRef = useRef<HTMLDivElement>(null)
  const menuId = useId()

  useEffect(() => {
    if (!open) return
    const onPointer = (event: MouseEvent) => {
      if (!rootRef.current?.contains(event.target as Node)) setOpen(false)
    }
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setOpen(false)
    }
    document.addEventListener('mousedown', onPointer)
    document.addEventListener('keydown', onKey)
    return () => {
      document.removeEventListener('mousedown', onPointer)
      document.removeEventListener('keydown', onKey)
    }
  }, [open])

  const itemClass = ({ isActive }: { isActive: boolean }) =>
    `block px-3 py-2 text-sm ${
      isActive ? 'bg-surface-container text-ink font-semibold' : 'text-on-surface hover:bg-surface-container'
    }`

  return (
    <div className="relative" ref={rootRef}>
      <button
        type="button"
        className="flex items-center gap-2 rounded-full py-1 pr-2 pl-1 text-sm text-inverse-on-surface hover:bg-inverse-on-surface/10 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary-container"
        aria-haspopup="menu"
        aria-expanded={open}
        aria-controls={menuId}
        onClick={() => setOpen((current) => !current)}
      >
        <span className="flex h-8 w-8 items-center justify-center rounded-full bg-primary-container text-xs font-semibold text-on-primary-container">
          {initials(name)}
        </span>
        <span className="hidden max-w-[9rem] truncate sm:inline">{name}</span>
      </button>
      {open ? (
        <div
          id={menuId}
          role="menu"
          className="absolute right-0 z-50 mt-2 w-52 overflow-hidden rounded-xl border border-outline-variant bg-surface py-1 text-on-surface shadow-lg"
        >
          <p className="truncate px-3 py-2 text-xs text-on-surface-variant">{name}</p>
          <NavLink to="/" end className={`${itemClass({ isActive: false })} lg:hidden`} role="menuitem" onClick={() => setOpen(false)}>
            Home
          </NavLink>
          <NavLink to="/directory" className={({ isActive }) => `${itemClass({ isActive })} lg:hidden`} role="menuitem" onClick={() => setOpen(false)}>
            Find support
          </NavLink>
          <NavLink to="/dashboard" className={itemClass} role="menuitem" onClick={() => setOpen(false)}>
            Dashboard
          </NavLink>
          <NavLink to="/threads" className={itemClass} role="menuitem" onClick={() => setOpen(false)}>
            Messages
          </NavLink>
          {showProfileEdit ? (
            <NavLink to="/profile/edit" className={itemClass} role="menuitem" onClick={() => setOpen(false)}>
              Edit profile
            </NavLink>
          ) : null}
          <button
            type="button"
            role="menuitem"
            className="block w-full border-t border-outline-variant px-3 py-2 text-left text-sm text-error hover:bg-surface-container"
            onClick={() => {
              setOpen(false)
              onLogout()
            }}
          >
            Log out
          </button>
        </div>
      ) : null}
    </div>
  )
}
