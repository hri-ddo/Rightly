import type { ReactNode } from 'react'
import { Check } from 'lucide-react'

export type TagTone = 'yellow' | 'violet' | 'neutral' | 'success' | 'danger'

const dotColors: Record<TagTone, string> = {
  yellow: 'bg-accent-yellow',
  violet: 'bg-accent-violet',
  neutral: 'bg-outline',
  success: 'bg-success',
  danger: 'bg-error',
}

/** Small white pill with colored status dot — adapted from Filko's schedule tags. */
export function TagPill({
  tone = 'neutral',
  children,
  className = '',
}: {
  tone?: TagTone
  children: ReactNode
  className?: string
}) {
  return (
    <span
      className={`inline-flex shrink-0 items-center gap-1.5 rounded-full border border-hairline bg-surface-container-lowest px-2.5 py-0.5 text-xs font-medium text-ink ${className}`}
    >
      <span className={`h-1.5 w-1.5 rounded-full ${dotColors[tone]}`} aria-hidden />
      {children}
    </span>
  )
}

/** Compact topbar status/metric chip. */
export function StatChip({
  icon,
  children,
  className = '',
}: {
  icon: ReactNode
  children: ReactNode
  className?: string
}) {
  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full border border-hairline bg-surface-container-lowest px-3 py-1 text-xs font-medium text-ink ${className}`}
    >
      {icon}
      <span className="tabular-nums">{children}</span>
    </span>
  )
}

/** Minimal violet progress bar on a hairline track. */
export function ProgressBar({
  value,
  max = 100,
  label,
}: {
  value: number
  max?: number
  label?: string
}) {
  const pct = max <= 0 ? 0 : Math.max(0, Math.min(100, Math.round((value / max) * 100)))
  return (
    <div className="flex items-center gap-3">
      <div
        className="h-1.5 w-28 overflow-hidden rounded-full bg-panel sm:w-36"
        role="progressbar"
        aria-valuenow={pct}
        aria-valuemin={0}
        aria-valuemax={100}
        aria-label={label ?? 'Progress'}
      >
        <div
          className="h-full rounded-full bg-accent-violet transition-[width] duration-300"
          style={{ width: `${pct}%` }}
        />
      </div>
      <span className="text-xs font-medium tabular-nums text-on-surface-variant">{pct}%</span>
    </div>
  )
}

export type StepState = 'done' | 'current' | 'upcoming'

/** Vertical checklist icon tile: dark+yellow check when done, outlined when current, muted when upcoming. */
export function StepTile({
  state,
  icon,
}: {
  state: StepState
  icon: ReactNode
}) {
  const boxClass =
    state === 'done'
      ? 'bg-ink text-canvas border-ink'
      : state === 'current'
        ? 'bg-surface-container-lowest text-ink border-ink'
        : 'bg-canvas text-outline border-hairline'

  return (
    <span className="relative flex h-10 w-10 shrink-0 items-center justify-center">
      <span className={`flex h-full w-full items-center justify-center rounded-default border transition-colors ${boxClass}`}>
        {icon}
      </span>
      {state === 'done' ? (
        <span
          className="absolute -right-1 -bottom-1 flex h-4 w-4 items-center justify-center rounded-full border border-canvas bg-accent-yellow text-ink"
          aria-hidden
        >
          <Check className="h-2.5 w-2.5 stroke-[3]" />
        </span>
      ) : null}
    </span>
  )
}
