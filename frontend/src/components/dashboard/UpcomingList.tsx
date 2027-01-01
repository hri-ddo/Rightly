import { useState } from 'react'
import { Link } from 'react-router-dom'
import { CloudSun } from 'lucide-react'
import { calendarService } from '../../services/calendarService'
import { formatApiError } from '../../utils/formatError'
import { Alert } from '../ui/Alert'
import { Button, ButtonLink } from '../ui/Button'
import { TagPill, type TagTone } from '../ui/FilkoPrimitives'
import type { CalendarOverview, MeetingResponse, WeatherForecast } from '../../types/api'

interface ScheduleItem {
  id: string
  group: string
  title: string
  time: string
  tag: string
  tone: TagTone
  to?: string
  href?: string | null
  sortKey: number
}

function dhakaDayKey(date: Date) {
  return new Intl.DateTimeFormat('en-CA', {
    timeZone: 'Asia/Dhaka',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).format(date)
}

function groupLabel(value: string | null) {
  if (!value) return 'Unscheduled'
  const date = new Date(value)
  if (Number.isNaN(date.getTime())) return 'Upcoming'
  const today = dhakaDayKey(new Date())
  const tomorrow = dhakaDayKey(new Date(Date.now() + 24 * 60 * 60 * 1000))
  const key = dhakaDayKey(date)
  if (key === today) return 'Today'
  if (key === tomorrow) return 'Tomorrow'
  return new Intl.DateTimeFormat('en-GB', {
    timeZone: 'Asia/Dhaka',
    weekday: 'short',
    day: 'numeric',
    month: 'short',
  }).format(date)
}

function timeLabel(value: string | null) {
  if (!value) return 'Time to be confirmed'
  const date = new Date(value)
  if (Number.isNaN(date.getTime())) return value
  const diffMin = Math.round((date.getTime() - Date.now()) / 60000)
  if (diffMin > 0 && diffMin < 60) return `Starts in ${diffMin} min`
  return new Intl.DateTimeFormat('en-GB', {
    timeZone: 'Asia/Dhaka',
    hour: 'numeric',
    minute: '2-digit',
  }).format(date)
}

export function UpcomingList({
  userId,
  meetings,
  calendar,
  now,
  loading,
  error,
  onRetry,
}: {
  userId: string
  meetings: MeetingResponse[] | null
  calendar: CalendarOverview | null
  now?: number
  loading: boolean
  error: string | null
  onRetry: () => void
}) {
  const [connectError, setConnectError] = useState<string | null>(null)
  const [connecting, setConnecting] = useState(false)

  const cutoff = (now ?? 0) - 60 * 60 * 1000
  const items: ScheduleItem[] = []

  for (const m of meetings ?? []) {
    if (m.status === 'DECLINED') continue
    const ts = m.startTimeUtc ? new Date(m.startTimeUtc).getTime() : Number.MAX_SAFE_INTEGER
    if (m.startTimeUtc && ts < cutoff) continue
    items.push({
      id: `m-${m.id}`,
      group: groupLabel(m.startTimeUtc ?? m.startDhaka),
      title: m.requesterId === userId ? m.professionalName : m.requesterName,
      time: timeLabel(m.startTimeUtc ?? m.startDhaka),
      tag: m.status === 'ACCEPTED' ? 'Meeting' : 'Requested',
      tone: m.status === 'ACCEPTED' ? 'yellow' : 'violet',
      to: '/threads',
      sortKey: ts,
    })
  }

  for (const ev of calendar?.events ?? []) {
    const ts = ev.start ? new Date(ev.start).getTime() : Number.MAX_SAFE_INTEGER
    items.push({
      id: `c-${ev.id}`,
      group: groupLabel(ev.start),
      title: ev.title,
      time: timeLabel(ev.start),
      tag: 'Calendar',
      tone: 'neutral',
      href: ev.href,
      sortKey: ts,
    })
  }

  items.sort((a, b) => a.sortKey - b.sortKey)
  const grouped = new Map<string, ScheduleItem[]>()
  for (const item of items.slice(0, 5)) {
    const list = grouped.get(item.group) ?? []
    list.push(item)
    grouped.set(item.group, list)
  }

  async function connectCalendar() {
    setConnectError(null)
    setConnecting(true)
    try {
      window.location.assign(await calendarService.start())
    } catch (err) {
      setConnectError(formatApiError(err))
      setConnecting(false)
    }
  }

  async function disconnectCalendar() {
    setConnectError(null)
    try {
      await calendarService.disconnect()
      onRetry()
    } catch (err) {
      setConnectError(formatApiError(err))
    }
  }

  return (
    <section id="upcoming" aria-labelledby="upcoming-heading">
      <div className="flex items-baseline justify-between gap-3">
        <h2 id="upcoming-heading" className="font-display text-2xl font-medium text-ink">
          Upcoming
        </h2>
        <Link to="/threads" className="text-xs font-medium text-on-surface-variant hover:text-ink">
          See all
        </Link>
      </div>

      {connectError ? (
        <div className="mt-3">
          <Alert variant="error">{connectError}</Alert>
        </div>
      ) : null}

      {loading && !meetings ? (
        <div className="mt-4 space-y-3">
          <div className="h-20 animate-pulse rounded-default bg-panel" />
          <div className="h-20 animate-pulse rounded-default bg-panel-soft" />
        </div>
      ) : error ? (
        <div className="mt-4">
          <Alert variant="error">{error}</Alert>
          <button type="button" className="mt-2 text-xs font-medium text-ink underline" onClick={onRetry}>
            Try again
          </button>
        </div>
      ) : grouped.size === 0 ? (
        <div className="mt-4 rounded-default bg-panel p-5">
          <p className="text-sm font-medium text-ink">No upcoming meetings yet</p>
          <p className="mt-1 text-xs text-on-surface-variant">
            Browse verified lawyers or psychiatrists to request a time.
          </p>
          <ButtonLink to="/directory" arrow variant="outline" className="mt-4 py-1.5 text-xs">
            Find someone
          </ButtonLink>
        </div>
      ) : (
        <div className="mt-4 space-y-5">
          {Array.from(grouped.entries()).map(([label, groupItems]) => (
            <div key={label}>
              <p className="mb-2 text-xs font-medium text-outline">{label}</p>
              <ul className="space-y-2.5">
                {groupItems.map((item) => (
                  <li key={item.id}>
                    {item.href ? (
                      <a
                        href={item.href}
                        target="_blank"
                        rel="noreferrer"
                        className="block rounded-default bg-panel p-4 transition-colors hover:bg-surface-container-high"
                      >
                        <ScheduleRow item={item} />
                      </a>
                    ) : (
                      <Link
                        to={item.to ?? '/threads'}
                        className="block rounded-default bg-panel p-4 transition-colors hover:bg-surface-container-high"
                      >
                        <ScheduleRow item={item} />
                      </Link>
                    )}
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      )}

      {calendar?.configured ? (
        <div className="mt-4 pt-2">
          {calendar.connected ? (
            <button
              type="button"
              className="text-xs font-medium text-on-surface-variant underline hover:text-ink"
              onClick={() => void disconnectCalendar()}
            >
              Disconnect Google Calendar
            </button>
          ) : (
            <Button
              variant="outline"
              className="w-full py-2 text-xs"
              disabled={connecting}
              onClick={() => void connectCalendar()}
            >
              {connecting ? 'Opening Google…' : 'Connect Google Calendar'}
            </Button>
          )}
        </div>
      ) : null}
    </section>
  )
}

function ScheduleRow({ item }: { item: ScheduleItem }) {
  return (
    <div className="flex items-start justify-between gap-3">
      <div className="min-w-0">
        <p className="truncate text-sm font-semibold text-ink">{item.title}</p>
        <p className="mt-1 text-xs text-on-surface-variant">{item.time}</p>
      </div>
      <TagPill tone={item.tone}>{item.tag}</TagPill>
    </div>
  )
}

export function WeatherCard({
  forecast,
  loading,
}: {
  forecast: WeatherForecast | null
  loading: boolean
}) {
  if (loading && !forecast) {
    return <div className="h-24 animate-pulse rounded-default bg-panel-soft" />
  }
  if (!forecast) return null

  return (
    <section
      aria-label={`Weather in ${forecast.place}`}
      className="rounded-default border border-hairline bg-surface-container-lowest p-4"
    >
      <div className="flex items-center justify-between gap-3">
        <div>
          <p className="text-xs font-medium text-outline">{forecast.place}</p>
          <p className="mt-0.5 font-display text-2xl font-semibold tabular-nums text-ink">
            {forecast.temperatureC}°C
          </p>
          <p className="text-xs text-on-surface-variant">{forecast.condition}</p>
        </div>
        <CloudSun className="h-7 w-7 text-accent-yellow-hover" strokeWidth={1.5} aria-hidden />
      </div>
      {forecast.days.length > 0 ? (
        <ul className="mt-3 divide-y divide-hairline border-t border-hairline pt-1">
          {forecast.days.slice(0, 3).map((day) => (
            <li key={day.date} className="flex items-center justify-between py-1.5 text-xs">
              <span className="text-ink">{day.label}</span>
              <span className="text-on-surface-variant">{day.condition}</span>
              <span className="tabular-nums text-ink">
                {day.highC}° / {day.lowC}°
              </span>
            </li>
          ))}
        </ul>
      ) : null}
    </section>
  )
}
