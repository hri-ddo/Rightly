import { ShieldAlert } from 'lucide-react'
import { ButtonLink } from '../ui/Button'

/** Safety-first yellow promo card adapted from Filko's bottom sidebar card. */
export function HelpCard() {
  return (
    <div className="relative rounded-default bg-accent-yellow p-4 pt-6 text-ink">
      <div
        className="absolute -top-4 left-1/2 flex h-8 w-8 -translate-x-1/2 items-center justify-center rounded-full border border-hairline bg-surface-container-lowest text-ink"
        aria-hidden
      >
        <ShieldAlert className="h-4 w-4" />
      </div>
      <p className="text-center font-display text-base font-semibold leading-snug text-ink">
        Need help right now?
      </p>
      <p className="mt-1 text-center text-xs text-ink/80">
        Call{' '}
        <a href="tel:999" className="font-semibold underline">
          999
        </a>{' '}
        or{' '}
        <a href="tel:109" className="font-semibold underline">
          109
        </a>
        . Free, 24/7.
      </p>
      <ButtonLink
        to="/emergency"
        arrow
        className="mt-3 w-full border-surface-container-lowest bg-surface-container-lowest py-2 text-xs font-semibold text-ink hover:bg-canvas"
      >
        Emergency page
      </ButtonLink>
    </div>
  )
}
