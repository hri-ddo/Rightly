import { useEffect, useId, useRef, useState } from 'react'
import { NavLink } from 'react-router-dom'

function initials(name: string) {
  const cleaned = name.replace(/^(Adv\.|Dr\.)\s+/i, '').trim()
  const parts = cleaned.split(/\s+/).filter(Boolean)
  if (parts.length === 0) return '?'
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase()
  return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase()
}

export function ProfileMenu({
  name,
  email,
  showProfileEdit,
  onLogout,
}: {
  name: string
  email?: string | null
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
    `block px-3.5 py-2 text-sm transition-colors ${
      isActive ? 'bg-panel-soft font-medium text-ink' : 'text-ink hover:bg-panel-soft'
    }`

  return (
    <div className="relative" ref={rootRef}>
      <button
        type="button"
        className="flex h-9 w-9 items-center justify-center rounded-default bg-accent-violet text-xs font-semibold text-white transition-colors hover:bg-accent-violet-deep"
        aria-label={`Account menu for ${name}`}
        aria-haspopup="menu"
        aria-expanded={open}
        aria-controls={menuId}
        onClick={() => setOpen((current) => !current)}
      >
        {initials(name)}
      </button>
      {open ? (
        <div
          id={menuId}
          role="menu"
          className="absolute right-0 z-50 mt-2 w-56 overflow-hidden rounded-default border border-hairline bg-surface-container-lowest py-1 text-ink shadow-[var(--shadow-popover)]"
        >
          <div className="border-b border-hairline px-3.5 py-2.5">
            <p className="truncate text-sm font-medium text-ink">{name}</p>
            {email ? <p className="truncate text-xs text-outline">{email}</p> : null}
          </div>
          <NavLink to="/" end className={itemClass} role="menuitem" onClick={() => setOpen(false)}>
            Dashboard
          </NavLink>
          <NavLink to="/verify" className={itemClass} role="menuitem" onClick={() => setOpen(false)}>
            Verification
          </NavLink>
          <NavLink to="/threads" className={itemClass} role="menuitem" onClick={() => setOpen(false)}>
            Messages
          </NavLink>
          {showProfileEdit ? (
            <NavLink to="/profile/edit" className={itemClass} role="menuitem" onClick={() => setOpen(false)}>
              Edit public profile
            </NavLink>
          ) : null}
          <button
            type="button"
            role="menuitem"
            className="mt-1 block w-full border-t border-hairline px-3.5 py-2 text-left text-sm text-error transition-colors hover:bg-error-container/40"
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
