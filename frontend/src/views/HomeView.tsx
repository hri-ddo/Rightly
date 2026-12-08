import { useCallback } from 'react'
import { Link } from 'react-router-dom'
import { dashboardService } from '../services/dashboardService'
import { useAuth } from '../context/AuthContext'
import { ButtonLink } from '../components/ui/Button'
import { Alert } from '../components/ui/Alert'
import { HomeSidebar } from '../components/HomeSidebar'
import { NewsScroll } from '../components/NewsScroll'
import { useAsyncResource } from '../hooks/useAsyncResource'
import type { Role, UserResponse, VerificationStatus } from '../types/api'

export function HomeView() {
  const { user, loading } = useAuth()

  if (loading) {
    return <HomeSkeleton />
  }

  if (user) {
    return <MemberHome user={user} />
  }

  return <GuestHome />
}

function HomeFeed({ user }: { user: UserResponse | null }) {
  return (
    <div className="mx-auto grid w-full max-w-7xl items-start gap-8 px-4 pt-2 lg:grid-cols-12 lg:gap-12 lg:px-12">
      <div className="order-2 min-w-0 lg:order-1 lg:col-span-7">
        <NewsScroll />
      </div>
      <aside className="order-1 lg:sticky lg:top-28 lg:order-2 lg:col-span-5">
        <HomeSidebar user={user} />
      </aside>
    </div>
  )
}

function GuestHome() {
  return (
    <section className="w-full">
      <HomeFeed user={null} />
      <div className="border-y border-parchment-border bg-surface-container-low py-10 lg:py-14">
        <div className="mx-auto grid max-w-7xl items-start gap-12 px-4 lg:grid-cols-12 lg:gap-14 lg:px-12">
          <div className="lg:col-span-7">
            <h1 className="font-display text-3xl leading-tight tracking-tight text-ink lg:text-5xl lg:tracking-tighter">
              Your rights, your voice, and a{' '}
              <span className="border-b-2 border-brand-crimson pb-0.5">clear path forward</span> in Bangladesh.
            </h1>
            <p className="mt-6 max-w-2xl text-lg text-on-surface-variant">
              Rightly helps verified citizens understand what applies to their situation, connect with lawyers or
              psychiatrists, and move forward without navigating a cold bureaucratic interface.
            </p>
            <div className="mt-9 flex flex-wrap gap-3">
              <ButtonLink to="/directory">Find a professional</ButtonLink>
              <ButtonLink to="/register" variant="secondary">
                Create account
              </ButtonLink>
            </div>
          </div>

          <aside className="lg:col-span-5">
            <DirectoryRegister />
          </aside>
        </div>
      </div>

      <div className="mx-auto max-w-7xl px-4 py-14 lg:px-12">
        <HowItWorksSections />
      </div>
    </section>
  )
}

function MemberHome({ user }: { user: UserResponse }) {
  const name = firstName(user.fullName)
  const next = nextStep(user)
  const actions = memberActions(user)

  return (
    <section className="w-full">
      <HomeFeed user={user} />
      <div className="border-y border-parchment-border bg-surface-container-low py-10 lg:py-14">
        <div className="mx-auto max-w-7xl px-4 lg:px-12">
          <h1 className="max-w-3xl font-display text-3xl leading-tight tracking-tight text-ink lg:text-5xl lg:tracking-tighter">
            Welcome back, {name}.
          </h1>
          <p className="mt-5 max-w-2xl text-lg text-on-surface-variant">
            You are signed in as {rolePhrase(user.role)}. {next.note} Rightly stays with you when you need a lawyer, a
            psychiatrist, or a quiet next step.
          </p>
          <div className="mt-8 flex flex-wrap gap-3">
            <ButtonLink to={next.to}>{next.label}</ButtonLink>
            <ButtonLink to="/directory" variant="outline">
              Browse the directory
            </ButtonLink>
          </div>
        </div>
      </div>

      <div className="mx-auto grid max-w-7xl items-start gap-12 px-4 py-14 lg:grid-cols-12 lg:gap-16 lg:px-12">
        <div className="lg:col-span-7">
          <h2 className="font-display text-2xl text-ink lg:text-[1.75rem]">What you can do</h2>
          <p className="mt-3 max-w-xl text-sm leading-relaxed text-on-surface-variant">
            Start with the thing that would help most today. Each path is already open on your account.
          </p>
          <nav aria-label="Things you can do on Rightly" className="mt-8 border-y border-outline-variant">
            <ul>
              {actions.map((action) => (
                <li key={action.to} className="border-b border-outline-variant/60 last:border-b-0">
                  <Link
                    to={action.to}
                    className="group block py-5 transition-colors hover:bg-surface-container-lowest focus-visible:bg-surface-container-lowest"
                  >
                    <span className="block font-display text-xl text-ink group-hover:underline group-hover:decoration-outline-variant group-hover:underline-offset-4">
                      {action.title}
                    </span>
                    <span className="mt-1 block max-w-xl text-sm leading-relaxed text-on-surface-variant">
                      {action.body}
                    </span>
                  </Link>
                </li>
              ))}
            </ul>
          </nav>
        </div>

        <aside className="lg:col-span-5">
          <DirectoryRegister compact />
        </aside>
      </div>

      <div className="border-t border-parchment-border bg-surface-container-low/60">
        <div className="mx-auto max-w-7xl px-4 py-14 lg:px-12">
          <h2 className="font-display text-2xl text-ink lg:text-[1.75rem]">What we offer</h2>
          <p className="mt-3 max-w-2xl text-sm leading-relaxed text-on-surface-variant">
            Rightly is a legal advocacy and mental-health support platform for people in Bangladesh. These are the
            services you can use now.
          </p>
          <div className="mt-10 grid gap-10 lg:grid-cols-3 lg:gap-12">
            <article>
              <h3 className="font-display text-xl text-ink">Verified lawyers</h3>
              <p className="mt-3 text-sm leading-relaxed text-on-surface-variant">
                Browse advocates who publish their own district, specialty, languages, and fee. Filter the live
                directory, then open a private thread or request a meeting in Bangladesh time.
              </p>
            </article>
            <article>
              <h3 className="font-display text-xl text-ink">Psychiatrists who listen</h3>
              <p className="mt-3 text-sm leading-relaxed text-on-surface-variant">
                Find licensed psychiatrists for trauma-informed care. The same directory, messaging, and call room
                you use for legal help also works for mental-health support.
              </p>
            </article>
            <article>
              <h3 className="font-display text-xl text-ink">Safety within reach</h3>
              <p className="mt-3 text-sm leading-relaxed text-on-surface-variant">
                Emergency numbers stay on every page. Quick Exit leaves the site immediately. The{' '}
                <Link to="/emergency" className="text-ink underline decoration-outline-variant underline-offset-2">
                  emergency page
                </Link>{' '}
                stays available even if you go offline.
              </p>
            </article>
          </div>
        </div>
      </div>
    </section>
  )
}

function DirectoryRegister({ compact = false }: { compact?: boolean }) {
  const fetchSummary = useCallback(() => dashboardService.summary(), [])
  const { data, loading, error, retry } = useAsyncResource(fetchSummary)

  return (
    <div className="archive-panel p-6 lg:p-7">
      <h2 className="font-display text-xl text-ink">{compact ? 'Who is here with you' : 'Directory register'}</h2>
      <p className="mt-2 text-sm text-on-surface-variant">
        {compact
          ? 'These counts come from the live directory — people you can actually reach.'
          : 'Counts below are loaded from the live database — not marketing placeholders.'}
      </p>

      {error ? (
        <div className="mt-4">
          <Alert variant="error" title="Could not load register">
            {error}
            <button type="button" className="ml-2 font-semibold underline" onClick={retry}>
              Retry
            </button>
          </Alert>
        </div>
      ) : null}

      <dl className="mt-6 space-y-0 border-y border-outline-variant">
        <RegisterRow label="Advocates listed" loading={loading} value={data?.lawyersCount} />
        <RegisterRow label="Psychiatrists listed" loading={loading} value={data?.psychiatristsCount} />
        <RegisterRow label="Verified members" loading={loading} value={data?.verifiedUsersCount} />
      </dl>

      {!loading && !error && data && data.lawyersCount === 0 && data.psychiatristsCount === 0 ? (
        <p className="mt-4 text-sm text-on-surface-variant">
          No published profiles yet. Start Docker and the API to load seeded professionals.
        </p>
      ) : (
        <p className="mt-4 text-sm text-on-surface-variant">
          <Link to="/directory" className="font-medium text-ink underline decoration-outline-variant underline-offset-2">
            Open the full directory
          </Link>{' '}
          to filter by district, specialty, and fee.
        </p>
      )}
    </div>
  )
}

function HomeSkeleton() {
  return (
    <section className="w-full" aria-busy="true" aria-label="Loading home">
      <div className="border-b border-parchment-border bg-surface-container-low py-10 lg:py-14">
        <div className="mx-auto max-w-7xl px-4 lg:px-12">
          <div className="h-12 w-2/3 max-w-xl animate-pulse rounded bg-surface-container-high" />
          <div className="mt-6 h-5 w-full max-w-lg animate-pulse rounded bg-surface-container" />
          <div className="mt-3 h-5 w-2/3 max-w-md animate-pulse rounded bg-surface-container" />
        </div>
      </div>
    </section>
  )
}

function RegisterRow({
  label,
  value,
  loading,
}: {
  label: string
  value?: number
  loading: boolean
}) {
  return (
    <div className="flex items-baseline justify-between gap-4 border-b border-outline-variant/60 py-4 last:border-b-0">
      <dt className="text-sm text-on-surface-variant">{label}</dt>
      <dd className="font-display text-2xl tabular-nums text-ink">
        {loading ? <span className="inline-block h-7 w-10 animate-pulse rounded bg-surface-container-high" /> : (value ?? '—')}
      </dd>
    </div>
  )
}

/** Editorial three-column explainer — prose blocks, not icon cards (craft-floor). */
function HowItWorksSections() {
  return (
    <div className="grid gap-10 lg:grid-cols-3 lg:gap-12">
      <article>
        <h2 className="font-display text-2xl text-ink">Verify once</h2>
        <p className="mt-3 text-sm leading-relaxed text-on-surface-variant">
          Register with email or phone, confirm a one-time code, then upload your NID and a selfie. Verification unlocks
          directory messaging and safety tools in later sprints.
        </p>
      </article>
      <article>
        <h2 className="font-display text-2xl text-ink">Find the right professional</h2>
        <p className="mt-3 text-sm leading-relaxed text-on-surface-variant">
          Lawyers and psychiatrists maintain their own profiles. Every card you see in the directory is a row returned
          from PostgreSQL — filtered by role, district, and specialty.
        </p>
      </article>
      <article>
        <h2 className="font-display text-2xl text-ink">Safety built in</h2>
        <p className="mt-3 text-sm leading-relaxed text-on-surface-variant">
          Emergency numbers stay visible on every page. Quick Exit leaves the site immediately. The{' '}
          <Link to="/emergency" className="text-ink underline">
            emergency page
          </Link>{' '}
          is cached for offline access.
        </p>
      </article>
    </div>
  )
}

function firstName(fullName: string): string {
  const parts = fullName.trim().split(/\s+/).filter(Boolean)
  const given = parts.find((part) => !/^(adv|advocate|dr|doctor|mr|mrs|ms|md|prof|professor)\.?$/i.test(part))
  return given || parts[0] || 'there'
}

function rolePhrase(role: Role): string {
  if (role === 'LAWYER') return 'an advocate'
  if (role === 'PSYCHIATRIST') return 'a psychiatrist'
  return 'a member'
}

function nextStep(user: UserResponse): { to: string; label: string; note: string } {
  const status: VerificationStatus = user.verificationStatus
  if (status === 'UNVERIFIED') {
    return {
      to: '/verify',
      label: 'Complete verification',
      note: 'Upload your NID and a selfie when you are ready. Verification unlocks private messages and meetings.',
    }
  }
  if (status === 'PENDING') {
    return {
      to: '/verify',
      label: 'Check verification',
      note: 'Your documents are with us. You can still browse the directory while verification finishes.',
    }
  }
  if (status === 'REJECTED') {
    return {
      to: '/verify',
      label: 'Try verification again',
      note: 'The last NID or selfie could not be confirmed. You can upload clearer copies and continue from there.',
    }
  }
  if (user.role === 'LAWYER' || user.role === 'PSYCHIATRIST') {
    return {
      to: '/profile/edit',
      label: 'Update your public profile',
      note: 'People searching the directory see the district, specialty, and fee you publish here.',
    }
  }
  return {
    to: '/directory',
    label: 'Find someone to talk to',
    note: 'You are verified. Open the directory, start a private thread, or request a meeting in Bangladesh time.',
  }
}

interface MemberAction {
  to: string
  title: string
  body: string
}

function memberActions(user: UserResponse): MemberAction[] {
  const verified = user.verificationStatus === 'VERIFIED'
  const professional = user.role === 'LAWYER' || user.role === 'PSYCHIATRIST'

  const actions: MemberAction[] = [
    {
      to: '/directory?role=LAWYER',
      title: 'Find a lawyer',
      body: 'Filter verified advocates by district, specialty, language, and fee, then open the profile that fits.',
    },
    {
      to: '/directory?role=PSYCHIATRIST',
      title: 'Find a psychiatrist',
      body: 'Reach licensed psychiatrists for trauma-informed care, in the same quiet directory you use for legal help.',
    },
    {
      to: verified ? '/threads' : '/verify',
      title: 'Message someone privately',
      body: verified
        ? 'Continue a thread, send a new message, or request a meeting without leaving Rightly.'
        : 'Verification unlocks private threads and meeting requests. You can still browse the directory now.',
    },
  ]

  if (professional) {
    actions.push({
      to: '/profile/edit',
      title: 'Keep your public profile current',
      body: 'People searching for help see your district, specialty, languages, and fee. Update them whenever they change.',
    })
  } else if (!verified) {
    actions.push({
      to: '/verify',
      title: 'Verify once',
      body: 'Confirm a one-time code if you have not already, then upload your NID and a selfie.',
    })
  }

  actions.push({
    to: '/emergency',
    title: 'Keep emergency numbers close',
    body: 'Call 999 or 109, or open the offline emergency page if you need help that cannot wait.',
  })

  return actions
}
