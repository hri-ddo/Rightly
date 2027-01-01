import { useCallback } from 'react'
import { Link } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import { dashboardService } from '../services/dashboardService'
import { messagingService } from '../services/messagingService'
import { schedulingService } from '../services/schedulingService'
import { calendarService } from '../services/calendarService'
import { weatherService } from '../services/weatherService'
import { useAsyncResource } from '../hooks/useAsyncResource'
import { ButtonLink } from '../components/ui/Button'
import { Alert } from '../components/ui/Alert'
import { FeatureCards } from '../components/dashboard/FeatureCards'
import { SetupProgress } from '../components/dashboard/SetupProgress'
import { UpcomingList, WeatherCard } from '../components/dashboard/UpcomingList'
import { NewsScroll } from '../components/NewsScroll'
import type { UserResponse, VerificationStatus } from '../types/api'

export function HomeView() {
  const { user, loading } = useAuth()

  if (loading) {
    return <HomeSkeleton />
  }

  if (user) {
    return <DashboardHome user={user} />
  }

  return <GuestLanding />
}

function DashboardHome({ user }: { user: UserResponse }) {
  const fetchWork = useCallback(async () => {
    const now = Date.now()
    const [meetings, calendar, threads] = await Promise.all([
      schedulingService.meetings().catch(() => []),
      calendarService.overview().catch(() => null),
      messagingService.listThreads().catch(() => []),
    ])
    return { meetings, calendar, threads, now }
  }, [])

  const fetchWeather = useCallback(() => weatherService.dhaka(), [])
  const work = useAsyncResource(fetchWork, [user.id])
  const weather = useAsyncResource(fetchWeather)

  const name = firstName(user.fullName)
  const cutoff = (work.data?.now ?? 0) - 60 * 60 * 1000
  const upcomingCount = (work.data?.meetings ?? []).filter((m) => {
    if (m.status === 'DECLINED') return false
    if (!m.startTimeUtc) return m.status === 'REQUESTED'
    return new Date(m.startTimeUtc).getTime() >= cutoff
  }).length

  const hero = heroCopy(user, upcomingCount)

  return (
    <div className="mx-auto max-w-6xl space-y-10 px-4 py-6 lg:px-8 lg:py-8">
      {/* Filko-inspired beige hero banner with subtle yellow curve */}
      <section className="relative overflow-hidden rounded-default bg-panel p-6 sm:p-8 lg:p-10">
        <svg
          aria-hidden
          viewBox="0 0 600 220"
          className="pointer-events-none absolute -top-6 -left-10 h-56 w-auto text-accent-yellow/55"
          fill="none"
        >
          <path d="M-20 120C90 210 260 20 380-40" stroke="currentColor" strokeWidth="1.5" />
        </svg>

        <div className="relative grid items-center gap-8 lg:grid-cols-12 lg:gap-10">
          <div className="lg:col-span-5">
            <p className="text-sm font-medium text-on-surface-variant">Hello, {name}</p>
            <h1 className="mt-3 font-display text-3xl font-medium leading-[1.08] tracking-tight text-ink sm:text-4xl">
              {hero.headline}
            </h1>
            <div className="mt-7">
              <ButtonLink to={hero.to} arrow>
                {hero.cta}
              </ButtonLink>
            </div>
          </div>

          <div className="lg:col-span-7">
            <FeatureCards />
          </div>
        </div>
      </section>

      {/* Main split: setup checklist (left) + upcoming & weather (right) */}
      <div className="grid items-start gap-10 lg:grid-cols-12">
        <div className="min-w-0 lg:col-span-7 xl:col-span-8">
          <SetupProgress
            user={user}
            threads={work.data?.threads ?? null}
            meetings={work.data?.meetings ?? null}
            calendar={work.data?.calendar ?? null}
          />
        </div>

        <aside className="space-y-6 lg:col-span-5 xl:col-span-4">
          <UpcomingList
            userId={user.id}
            meetings={work.data?.meetings ?? null}
            calendar={work.data?.calendar ?? null}
            now={work.data?.now}
            loading={work.loading}
            error={work.error}
            onRetry={work.retry}
          />
          <WeatherCard forecast={weather.data} loading={weather.loading} />
        </aside>
      </div>

      {/* Preserved news feed in a clean low-clutter band */}
      <section className="section-rule pt-8">
        <NewsScroll />
      </section>
    </div>
  )
}

function GuestLanding() {
  const fetchWeather = useCallback(() => weatherService.dhaka(), [])
  const weather = useAsyncResource(fetchWeather)

  return (
    <div className="w-full">
      <section className="mx-auto max-w-6xl px-4 py-8 lg:px-8 lg:py-12">
        <div className="relative overflow-hidden rounded-default bg-panel p-6 sm:p-10 lg:p-12">
          <svg
            aria-hidden
            viewBox="0 0 600 220"
            className="pointer-events-none absolute -top-8 -left-12 h-60 w-auto text-accent-yellow/55"
            fill="none"
          >
            <path d="M-20 120C90 210 260 20 380-40" stroke="currentColor" strokeWidth="1.5" />
          </svg>

          <div className="relative grid items-center gap-10 lg:grid-cols-12">
            <div className="lg:col-span-6">
              <p className="text-sm font-medium text-on-surface-variant">Legal &amp; mental health · Bangladesh</p>
              <h1 className="mt-3 font-display text-4xl font-medium leading-[1.06] tracking-tight text-ink sm:text-5xl">
                Your rights, your voice, and a clear path forward.
              </h1>
              <p className="mt-5 max-w-xl text-base text-on-surface-variant">
                Connect with verified lawyers and psychiatrists privately, without navigating a cluttered interface.
              </p>
              <div className="mt-8 flex flex-wrap gap-3">
                <ButtonLink to="/directory" arrow>
                  Find a professional
                </ButtonLink>
                <ButtonLink to="/register" variant="outline">
                  Create account
                </ButtonLink>
              </div>
            </div>

            <div className="lg:col-span-6">
              <FeatureCards />
            </div>
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-4 py-8 lg:px-8">
        <div className="grid items-start gap-8 lg:grid-cols-12">
          <div className="grid gap-6 sm:grid-cols-3 lg:col-span-8">
            <ExplainerStep
              num="01"
              title="Verify once"
              body="Confirm a one-time code, then upload your NID and a selfie to unlock private support."
            />
            <ExplainerStep
              num="02"
              title="Choose who fits"
              body="Browse verified advocates and psychiatrists filtered by district, specialty, language, and fee."
            />
            <ExplainerStep
              num="03"
              title="Stay safe"
              body="Emergency numbers stay pinned on every page. Quick Exit leaves instantly."
            />
          </div>

          <aside className="space-y-4 lg:col-span-4">
            <DirectoryRegister />
            <WeatherCard forecast={weather.data} loading={weather.loading} />
          </aside>
        </div>
      </section>

      <section className="mx-auto max-w-6xl border-t border-hairline px-4 py-10 lg:px-8">
        <NewsScroll />
      </section>
    </div>
  )
}

function ExplainerStep({ num, title, body }: { num: string; title: string; body: string }) {
  return (
    <article className="border-t border-hairline pt-4">
      <span className="text-xs font-medium tabular-nums text-outline">{num}</span>
      <h2 className="mt-2 font-display text-xl font-medium text-ink">{title}</h2>
      <p className="mt-2 text-sm leading-relaxed text-on-surface-variant">{body}</p>
    </article>
  )
}

function DirectoryRegister() {
  const fetchSummary = useCallback(() => dashboardService.summary(), [])
  const { data, loading, error, retry } = useAsyncResource(fetchSummary)

  return (
    <div className="rounded-default bg-panel p-5">
      <div className="flex items-baseline justify-between gap-2">
        <h2 className="font-display text-lg font-medium text-ink">Live directory</h2>
        <Link to="/directory" className="text-xs font-medium text-on-surface-variant hover:text-ink">
          Browse
        </Link>
      </div>

      {error ? (
        <div className="mt-3">
          <Alert variant="error">
            {error}{' '}
            <button type="button" className="font-semibold underline" onClick={retry}>
              Retry
            </button>
          </Alert>
        </div>
      ) : null}

      <dl className="mt-4 grid grid-cols-3 gap-3">
        <StatTile label="Lawyers" loading={loading} value={data?.lawyersCount} />
        <StatTile label="Psychiatrists" loading={loading} value={data?.psychiatristsCount} />
        <StatTile label="Verified" loading={loading} value={data?.verifiedUsersCount} />
      </dl>
    </div>
  )
}

function StatTile({ label, value, loading }: { label: string; value?: number; loading: boolean }) {
  return (
    <div className="rounded-default bg-surface-container-lowest p-3">
      <dd className="font-display text-2xl font-semibold tabular-nums text-ink">
        {loading ? <span className="inline-block h-6 w-8 animate-pulse rounded bg-panel" /> : (value ?? '—')}
      </dd>
      <dt className="mt-0.5 text-[11px] text-outline">{label}</dt>
    </div>
  )
}

function HomeSkeleton() {
  return (
    <div className="mx-auto max-w-6xl space-y-8 px-4 py-8 lg:px-8" aria-busy="true" aria-label="Loading">
      <div className="h-60 animate-pulse rounded-default bg-panel" />
      <div className="grid gap-8 lg:grid-cols-12">
        <div className="h-64 animate-pulse rounded-default bg-panel-soft lg:col-span-8" />
        <div className="h-64 animate-pulse rounded-default bg-panel-soft lg:col-span-4" />
      </div>
    </div>
  )
}

function firstName(fullName: string): string {
  const parts = fullName.trim().split(/\s+/).filter(Boolean)
  const given = parts.find((part) => !/^(adv|advocate|dr|doctor|mr|mrs|ms|md|prof|professor)\.?$/i.test(part))
  return given || parts[0] || 'there'
}

function heroCopy(user: UserResponse, upcomingCount: number): { headline: string; to: string; cta: string } {
  const status: VerificationStatus = user.verificationStatus
  if (status === 'UNVERIFIED') {
    return {
      headline: 'Verify once to unlock private support',
      to: '/verify',
      cta: 'Complete verification',
    }
  }
  if (status === 'PENDING') {
    return {
      headline: 'Your verification is in review',
      to: '/verify',
      cta: 'Check status',
    }
  }
  if (status === 'REJECTED') {
    return {
      headline: 'Upload clearer documents to continue',
      to: '/verify',
      cta: 'Try verification again',
    }
  }
  if (upcomingCount > 0) {
    return {
      headline: `You have ${upcomingCount} ${upcomingCount === 1 ? 'meeting' : 'meetings'} coming up`,
      to: '/threads',
      cta: 'View schedule',
    }
  }
  if (user.role === 'LAWYER' || user.role === 'PSYCHIATRIST') {
    return {
      headline: 'Keep your public profile ready for clients',
      to: '/profile/edit',
      cta: 'Edit profile',
    }
  }
  return {
    headline: 'Find someone verified to talk to today',
    to: '/directory',
    cta: 'Browse directory',
  }
}
