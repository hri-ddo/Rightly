import { useCallback, useEffect, useId, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { Bell } from 'lucide-react'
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
      // Badge stays as-is if the request fails.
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

  return (
    <div className="relative" ref={rootRef}>
      <button
        type="button"
        className="relative flex h-9 w-9 items-center justify-center rounded-default border border-hairline bg-surface-container-lowest text-ink transition-colors hover:border-ink"
        aria-label={unreadCount > 0 ? `Notifications, ${unreadCount} unread` : 'Notifications'}
        aria-haspopup="menu"
        aria-expanded={open}
        aria-controls={menuId}
        onClick={() => setOpen((current) => !current)}
      >
        <Bell className="h-4 w-4" aria-hidden />
        {unreadCount > 0 ? (
          <span
            className="absolute top-1.5 right-1.5 h-2 w-2 rounded-full bg-accent-violet ring-2 ring-surface-container-lowest"
            aria-hidden
          />
        ) : null}
      </button>
      {open ? (
        <div
          id={menuId}
          role="menu"
          className="absolute right-0 z-50 mt-2 w-80 overflow-hidden rounded-default border border-hairline bg-surface-container-lowest text-ink shadow-[var(--shadow-popover)] sm:w-96"
        >
          <div className="flex items-center justify-between gap-3 border-b border-hairline px-3.5 py-2.5">
            <p className="font-display text-sm font-semibold text-ink">Notifications</p>
            {unreadCount > 0 ? (
              <button
                type="button"
                className="text-xs font-medium text-accent-violet-deep hover:underline"
                onClick={() => void markAll()}
              >
                Mark all read
              </button>
            ) : null}
          </div>
          {items.length === 0 ? (
            <p className="px-4 py-8 text-center text-sm text-on-surface-variant">You’re all caught up.</p>
          ) : (
            <ul className="max-h-96 divide-y divide-hairline overflow-y-auto">
              {items.map((item) => (
                <li key={item.id}>
                  <Link
                    to={item.href}
                    role="menuitem"
                    className={`block px-3.5 py-3 transition-colors hover:bg-panel-soft ${
                      item.unread ? 'bg-accent-violet-soft/60' : ''
                    }`}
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
                      <span className="text-sm font-medium text-ink">{item.title}</span>
                      <span className="shrink-0 text-xs text-outline">{relativeTime(item.createdAt)}</span>
                    </span>
                    {item.body ? (
                      <span className="mt-0.5 block text-xs leading-relaxed text-on-surface-variant">
                        {item.body}
                      </span>
                    ) : null}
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
