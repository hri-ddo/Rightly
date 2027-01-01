import { Button } from './Button'

export function LoadingBlock({ label = 'Loading…' }: { label?: string }) {
  return (
    <div className="animate-pulse space-y-3" aria-busy="true" aria-label={label}>
      <div className="h-4 w-2/3 rounded bg-panel" />
      <div className="h-4 w-full rounded bg-panel-soft" />
      <div className="h-4 w-5/6 rounded bg-panel-soft" />
    </div>
  )
}

export function StatSkeleton() {
  return <div className="h-8 w-14 animate-pulse rounded bg-panel" aria-hidden />
}

export function ErrorState({ message, onRetry }: { message: string; onRetry?: () => void }) {
  return (
    <div className="rounded-default border border-error/30 bg-error-container/40 p-6 text-center">
      <p className="font-display text-lg text-ink">We could not load this section</p>
      <p className="mt-1.5 text-sm text-on-surface-variant">{message}</p>
      {onRetry ? (
        <Button variant="outline" className="mt-4" onClick={onRetry}>
          Try again
        </Button>
      ) : null}
    </div>
  )
}

export function EmptyState({
  title,
  description,
  action,
}: {
  title: string
  description?: string
  action?: React.ReactNode
}) {
  return (
    <div className="rounded-default bg-panel-soft p-8 text-center">
      <p className="font-display text-xl text-ink">{title}</p>
      {description ? <p className="mx-auto mt-1.5 max-w-md text-sm text-on-surface-variant">{description}</p> : null}
      {action ? <div className="mt-5 flex justify-center">{action}</div> : null}
    </div>
  )
}
