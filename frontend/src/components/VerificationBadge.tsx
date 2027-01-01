import { BadgeCheck, Clock, ShieldAlert, ShieldOff } from 'lucide-react'
import type { VerificationStatus } from '../types/api'

const config: Record<
  VerificationStatus,
  { label: string; dot: string; text: string; icon: typeof BadgeCheck }
> = {
  UNVERIFIED: {
    label: 'Not verified',
    dot: 'bg-outline',
    text: 'text-on-surface-variant',
    icon: ShieldOff,
  },
  PENDING: {
    label: 'In review',
    dot: 'bg-accent-yellow',
    text: 'text-ink',
    icon: Clock,
  },
  VERIFIED: {
    label: 'NID verified',
    dot: 'bg-success',
    text: 'text-success',
    icon: BadgeCheck,
  },
  REJECTED: {
    label: 'Rejected',
    dot: 'bg-error',
    text: 'text-error',
    icon: ShieldAlert,
  },
}

export function VerificationBadge({ status }: { status: VerificationStatus }) {
  const { label, text, icon: Icon } = config[status]
  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full border border-hairline bg-surface-container-lowest px-2.5 py-1 text-xs font-medium ${text}`}
    >
      <Icon className="h-3.5 w-3.5 shrink-0" aria-hidden />
      {label}
    </span>
  )
}
