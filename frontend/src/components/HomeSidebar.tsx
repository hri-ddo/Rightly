import { useCallback, useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { calendarService } from '../services/calendarService'
import { schedulingService } from '../services/schedulingService'
import { weatherService } from '../services/weatherService'
import { useAsyncResource } from '../hooks/useAsyncResource'
import { formatApiError } from '../utils/formatError'
import { Alert } from './ui/Alert'
import { Button } from './ui/Button'
import type { CalendarEvent, MeetingResponse, UserResponse } from '../types/api'

function when(value: string | null) {
  if (!value) return 'Time to be confirmed'
  const date = new Date(value)
  if (Number.isNaN(date.getTime())) return value
  return new Intl.DateTimeFormat('en-GB', {
    timeZone: 'Asia/Dhaka',
    weekday: 'short',
    day: 'numeric',
    month: 'short',
    hour: 'numeric',
    minute: '2-digit',
  }).format(date)
}

function workItems(meetings: MeetingResponse[], userId: string) {
  const cutoff = Date.now() - 60 * 60 * 1000
  return meetings
    .filter((meeting) => meeting.status !== 'DECLINED')
    .filter((meeting) => {
      if (!meeting.startTimeUtc) return meeting.status === 'REQUESTED'
      return new Date(meeting.startTimeUtc).getTime() >= cutoff
    })
    .sort((a, b) => {
      const left = a.startTimeUtc ? new Date(a.startTimeUtc).getTime() : Number.MAX_SAFE_INTEGER
      const right = b.startTimeUtc ? new Date(b.startTimeUtc).getTime() : Number.MAX_SAFE_INTEGER
      return left - right
    })
    .slice(0, 6)
    .map((meeting) => ({
      id: meeting.id,
      title: meeting.requesterId === userId ? meeting.professionalName : meeting.requesterName,
      when: when(meeting.startTimeUtc ?? meeting.startDhaka),
      status: meeting.status === 'ACCEPTED' ? 'Accepted' : 'Requested',
    }))
}

export function HomeSidebar({ user }: { user: UserResponse | null }) {
  const [params] = useSearchParams()
  const calendarFlag = params.get('calendar')
  const [connectError, setConnectError] = useState<string | null>(null)
  const [connecting, setConnecting] = useState(false)

  const fetchWeather = useCallback(() => weatherService.dhaka(), [])
  const weather = useAsyncResource(fetchWeather)

  const fetchWork = useCallback(async () => {
    if (!user) return null
    const [meetings, calendar] = await Promise.all([
      schedulingService.meetings(),
      calendarService.overview(),
    ])
    return { meetings, calendar }
  }, [user])
  const work = useAsyncResource(fetchWork, [user?.id])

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
      work.retry()
    } catch (err) {
      setConnectError(formatApiError(err))
    }
  }

  const forecast = weather.data
  const items = user && work.data ? workItems(work.data.meetings, user.id) : []
  const calendar = work.data?.calendar

  return (
    <div className="space-y-10 pb-8">
      <section aria-labelledby="home-weather-heading">
        <h2 id="home-weather-heading" className="font-display text-2xl text-ink">
          {forecast?.place ?? 'Dhaka'}
        </h2>
        {weather.loading && !forecast ? (
          <p className="mt-3 text-sm text-on-surface-variant">Reading the forecast…</p>
        ) : null}
        {weather.error ? (
          <div className="mt-3">
            <Alert>{weather.error}</Alert>
            <button type="button" className="mt-2 text-sm text-ink underline" onClick={weather.retry}>
              Try again
            </button>
          </div>
        ) : null}
        {forecast ? (
          <>
            <p className="mt-3 text-5xl font-semibold tabular-nums leading-none text-ink">
              {forecast.temperatureC}
              <span className="text-2xl font-normal">°C</span>
            </p>
            <p className="mt-2 text-sm text-on-surface-variant">{forecast.condition}</p>
            <ul className="mt-4 divide-y divide-outline-variant/80">
              {forecast.days.map((day) => (
                <li key={day.date} className="flex items-baseline gap-3 py-2.5 text-sm">
                  <span className="w-12 shrink-0 text-ink">{day.label}</span>
                  <span className="min-w-0 flex-1 text-on-surface-variant">{day.condition}</span>
                  <span className="shrink-0 tabular-nums text-ink">
                    {day.highC}° / {day.lowC}°
                  </span>
                </li>
              ))}
            </ul>
          </>
        ) : null}
      </section>

      {user ? (
        <section aria-labelledby="home-work-heading">
          <h2 id="home-work-heading" className="font-display text-2xl text-ink">
            Your work
          </h2>
          <p className="mt-2 text-sm leading-relaxed text-on-surface-variant">
            Meetings booked on Rightly, and Google Calendar once it is connected.
          </p>
          {calendarFlag === 'error' || calendarFlag === 'denied' ? (
            <div className="mt-3">
              <Alert>Google Calendar did not connect. You can try again.</Alert>
            </div>
          ) : null}
          {connectError ? (
            <div className="mt-3">
              <Alert>{connectError}</Alert>
            </div>
          ) : null}
          {work.loading && !work.data ? (
            <p className="mt-4 text-sm text-on-surface-variant">Loading your schedule…</p>
          ) : null}
          {work.error ? (
            <div className="mt-3">
              <Alert>{work.error}</Alert>
              <button type="button" className="mt-2 text-sm text-ink underline" onClick={work.retry}>
                Try again
              </button>
            </div>
          ) : null}

          {work.data ? (
            <>
              {items.length === 0 ? (
                <p className="mt-4 text-sm text-on-surface-variant">No meetings on the books.</p>
              ) : (
                <ul className="mt-4 divide-y divide-outline-variant/80">
                  {items.map((item) => (
                    <li key={item.id} className="py-3">
                      <Link to="/messages" className="block hover:text-ink">
                        <span className="block text-sm font-semibold text-ink">{item.title}</span>
                        <span className="mt-1 block text-sm text-on-surface-variant">
                          {item.when} · {item.status}
                        </span>
                      </Link>
                    </li>
                  ))}
                </ul>
              )}

              <div className="mt-6">
                <h3 className="font-display text-lg text-ink">Google Calendar</h3>
                {calendar?.configured && calendar.connected ? (
                  <EventList events={calendar.events} onDisconnect={() => void disconnectCalendar()} />
                ) : null}
                {calendar?.configured && !calendar.connected ? (
                  <Button className="mt-3" variant="outline" disabled={connecting} onClick={() => void connectCalendar()}>
                    {connecting ? 'Opening Google…' : 'Connect Google Calendar'}
                  </Button>
                ) : null}
                {calendar && !calendar.configured ? (
                  <p className="mt-2 text-sm leading-relaxed text-on-surface-variant">
                    Connecting a Google account needs an OAuth client on the server. Rightly meetings stay listed here
                    either way.
                  </p>
                ) : null}
              </div>
            </>
          ) : null}
        </section>
      ) : null}
    </div>
  )
}

function EventList({ events, onDisconnect }: { events: CalendarEvent[]; onDisconnect: () => void }) {
  return (
    <>
      {events.length === 0 ? (
        <p className="mt-2 text-sm text-on-surface-variant">Nothing coming up on Google Calendar.</p>
      ) : (
        <ul className="mt-3 divide-y divide-outline-variant/80">
          {events.map((event) => (
            <li key={event.id} className="py-3">
              {event.href ? (
                <a href={event.href} className="block hover:text-ink" target="_blank" rel="noreferrer">
                  <EventCopy event={event} />
                </a>
              ) : (
                <EventCopy event={event} />
              )}
            </li>
          ))}
        </ul>
      )}
      <button type="button" className="mt-3 text-sm text-ink underline" onClick={onDisconnect}>
        Disconnect Google Calendar
      </button>
    </>
  )
}

function EventCopy({ event }: { event: CalendarEvent }) {
  return (
    <>
      <span className="block text-sm font-semibold text-ink">{event.title}</span>
      <span className="mt-1 block text-sm text-on-surface-variant">{when(event.start)}</span>
    </>
  )
}
