import { Link } from 'react-router-dom'
import { BadgeCheck, Calendar, MessageSquare, ShieldCheck, UserCheck } from 'lucide-react'
import { ProgressBar, StepTile, type StepState } from '../ui/FilkoPrimitives'
import type { CalendarOverview, MeetingResponse, ThreadResponse, UserResponse } from '../../types/api'

interface SetupStep {
  id: string
  title: string
  description: string
  to: string
  done: boolean
  icon: React.ReactNode
}

export function SetupProgress({
  user,
  threads,
  meetings,
  calendar,
}: {
  user: UserResponse
  threads: ThreadResponse[] | null
  meetings: MeetingResponse[] | null
  calendar: CalendarOverview | null
}) {
  const verified = user.verificationStatus === 'VERIFIED'
  const pending = user.verificationStatus === 'PENDING'
  const hasThread = (threads?.length ?? 0) > 0
  const hasMeeting = (meetings?.filter((m) => m.status !== 'DECLINED').length ?? 0) > 0

  const steps: SetupStep[] = [
    {
      id: 'account',
      title: 'Account created',
      description: 'You are signed in with a private Rightly session.',
      to: '/verify',
      done: true,
      icon: <UserCheck className="h-4 w-4" aria-hidden />,
    },
    {
      id: 'verify',
      title: pending ? 'Identity verification in review' : 'Verify your identity',
      description: verified
        ? 'Your NID and selfie are approved. Private support is unlocked.'
        : 'Upload your NID and a selfie to unlock messages and meetings.',
      to: '/verify',
      done: verified,
      icon: <BadgeCheck className="h-4 w-4" aria-hidden />,
    },
    {
      id: 'thread',
      title: 'Start a private conversation',
      description: 'Reach out to a verified advocate or psychiatrist directly.',
      to: verified ? '/directory' : '/verify',
      done: hasThread,
      icon: <MessageSquare className="h-4 w-4" aria-hidden />,
    },
    {
      id: 'meeting',
      title: 'Schedule a consultation',
      description: 'Book a time in Bangladesh time and join the call room.',
      to: verified ? '/threads' : '/verify',
      done: hasMeeting,
      icon: <Calendar className="h-4 w-4" aria-hidden />,
    },
  ]

  if (calendar?.configured) {
    steps.push({
      id: 'calendar',
      title: 'Connect Google Calendar',
      description: 'Keep your Rightly meetings beside your personal schedule.',
      to: '/#upcoming',
      done: calendar.connected,
      icon: <ShieldCheck className="h-4 w-4" aria-hidden />,
    })
  }

  const doneCount = steps.filter((s) => s.done).length
  const firstOpenIndex = steps.findIndex((s) => !s.done)

  return (
    <section aria-labelledby="setup-heading">
      <div className="flex flex-wrap items-end justify-between gap-4 border-b border-hairline pb-4">
        <div>
          <p className="text-xs font-medium text-outline">
            Step {Math.min(doneCount + (firstOpenIndex === -1 ? 0 : 1), steps.length)} of {steps.length}
          </p>
          <h2 id="setup-heading" className="mt-1 font-display text-2xl font-medium text-ink">
            Getting started on Rightly
          </h2>
        </div>
        <ProgressBar value={doneCount} max={steps.length} label="Setup progress" />
      </div>

      <ol className="mt-5 space-y-1">
        {steps.map((step, index) => {
          const state: StepState = step.done
            ? 'done'
            : index === firstOpenIndex
              ? 'current'
              : 'upcoming'
          const isLast = index === steps.length - 1

          return (
            <li key={step.id} className="relative">
              {!isLast ? (
                <span
                  aria-hidden
                  className={`absolute top-11 bottom-0 left-[19px] w-px ${
                    step.done ? 'bg-accent-yellow' : 'bg-hairline'
                  }`}
                />
              ) : null}
              <Link
                to={step.to}
                className="group grid grid-cols-[2.5rem_1fr] items-center gap-4 rounded-default py-3 pr-2 transition-colors hover:bg-panel-soft/70 sm:grid-cols-[2.5rem_1fr_1.1fr]"
              >
                <StepTile state={state} icon={step.icon} />
                <span
                  className={`text-sm font-medium ${
                    state === 'upcoming' ? 'text-on-surface-variant' : 'text-ink group-hover:underline'
                  }`}
                >
                  {step.title}
                </span>
                <span className="col-start-2 text-xs leading-relaxed text-on-surface-variant sm:col-start-auto sm:text-sm">
                  {step.description}
                </span>
              </Link>
            </li>
          )
        })}
      </ol>
    </section>
  )
}
