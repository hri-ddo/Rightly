import { useCallback, useEffect, useId, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { notificationService } from '../services/notificationService'
import type { NotificationResponse } from '../types/api'

function relativeTime(value: string) {
  const then = new Date(value).getTime()
  const minutes = Math.max(0, Math.round((Date.now() - then) / 60000))
  if (minutes < 1) return 'Just now'
  if (minutes < 60) return `${minutes}m`
  const hours = Math.round(minutes / 60)
  if (hours < 24) return `${hours}h`
  const days = Math.round(hours / 24)
  return `${days}d`
}

export function NotificationBell() {
  const [open, setOpen] = useState(false)
  const [items, setItems] = useState<NotificationResponse[]>([])
  const [unreadCount, setUnreadCount] = useState(0)
  const rootRef = useRef<HTMLDivElement>(null)
  const menuId = useId()

  const refresh = useCallback(async () => {
    try {
      const inbox = await notificationService.inbox()
      setItems(inbox.items)
      setUnreadCount(inbox.unreadCount)
    } catch {
      // The badge stays as it was if the request fails.
    }
  }, [])

  useEffect(() => {
    void refresh()
    const timer = window.setInterval(() => void refresh(), 20000)
    const onFocus = () => void refresh()
    window.addEventListener('focus', onFocus)
    return () => {
      window.clearInterval(timer)
      window.removeEventListener('focus', onFocus)
    }
  }, [refresh])

  useEffect(() => {
    if (!open) return
    void refresh()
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
  }, [open, refresh])

  const markAll = async () => {
    await notificationService.markAllRead()
    setUnreadCount(0)
    setItems((current) => current.map((item) => ({ ...item, unread: false })))
  }

  const badge = unreadCount > 9 ? '9+' : String(unreadCount)

  return (
    <div className="relative" ref={rootRef}>
      <button
        type="button"
        className="relative flex h-9 w-9 items-center justify-center rounded-full text-inverse-on-surface hover:bg-inverse-on-surface/10 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary-container"
        aria-label={unreadCount > 0 ? `Notifications, ${unreadCount} unread` : 'Notifications'}
        aria-haspopup="menu"
        aria-expanded={open}
        aria-controls={menuId}
        onClick={() => setOpen((current) => !current)}
      >
        <BellIcon />
        {unreadCount > 0 ? (
          <span className="absolute -top-0.5 -right-0.5 flex h-4 min-w-4 items-center justify-center rounded-full bg-brand-crimson px-1 text-[10px] font-semibold leading-none text-white">
            {badge}
          </span>
        ) : null}
      </button>
      {open ? (
        <div
          id={menuId}
          role="menu"
          className="absolute right-0 z-50 mt-2 w-80 overflow-hidden rounded-xl border border-outline-variant bg-surface text-on-surface shadow-lg sm:w-96"
        >
          <div className="flex items-center justify-between gap-3 border-b border-outline-variant px-3 py-2.5">
            <p className="font-display text-base text-ink">Notifications</p>
            {unreadCount > 0 ? (
              <button type="button" className="text-xs text-on-surface-variant underline" onClick={() => void markAll()}>
                Mark all as read
              </button>
            ) : null}
          </div>
          {items.length === 0 ? (
            <p className="px-3 py-8 text-center text-sm text-on-surface-variant">You're all caught up.</p>
          ) : (
            <ul className="max-h-96 overflow-y-auto">
              {items.map((item) => (
                <li key={item.id}>
                  <Link
                    to={item.href}
                    role="menuitem"
                    className={`block px-3 py-2.5 hover:bg-surface-container ${item.unread ? 'bg-primary-container/10' : ''}`}
                    onClick={() => {
                      setOpen(false)
                      if (!item.unread) return
                      setUnreadCount((count) => Math.max(0, count - 1))
                      setItems((current) =>
                        current.map((entry) => (entry.id === item.id ? { ...entry, unread: false } : entry)),
                      )
                      void notificationService.markRead(item.id)
                    }}
                  >
                    <span className="flex items-start justify-between gap-3">
                      <span className="font-semibold text-ink">{item.title}</span>
                      <span className="shrink-0 text-xs text-on-surface-variant">{relativeTime(item.createdAt)}</span>
                    </span>
                    {item.body ? <span className="mt-0.5 block text-sm text-on-surface-variant">{item.body}</span> : null}
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </div>
      ) : null}
    </div>
  )
}

function BellIcon() {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <path
        d="M6 9a6 6 0 1 1 12 0c0 7 3 7 3 7H3s3 0 3-7Z"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinejoin="round"
      />
      <path d="M10 19a2 2 0 0 0 4 0" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
    </svg>
  )
}
