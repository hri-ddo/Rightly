import { Link, type LinkProps } from 'react-router-dom'
import { ArrowUpRight } from 'lucide-react'

type Variant = 'primary' | 'secondary' | 'accent' | 'outline' | 'danger' | 'ghost'

const variantClass: Record<Variant, string> = {
  primary: 'bg-ink text-canvas hover:bg-[#31312c] border border-ink',
  secondary: 'bg-panel text-ink hover:bg-surface-container-high border border-panel',
  accent:
    'bg-accent-yellow text-ink hover:bg-accent-yellow-hover border border-accent-yellow',
  outline:
    'bg-surface-container-lowest text-ink border border-hairline hover:border-ink hover:bg-surface-container-lowest',
  danger: 'bg-error text-on-error hover:bg-error/90 border border-error',
  ghost: 'bg-transparent text-ink hover:bg-panel-soft border border-transparent',
}

type ButtonProps = React.ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: Variant
  arrow?: boolean
}

export function Button({
  variant = 'primary',
  arrow = false,
  className = '',
  children,
  ...props
}: ButtonProps) {
  return (
    <button
      type="button"
      className={`inline-flex items-center justify-center gap-2 rounded-default px-4 py-2.5 text-sm font-medium transition-colors disabled:opacity-50 ${variantClass[variant]} ${className}`}
      {...props}
    >
      {children}
      {arrow ? <ArrowUpRight className="h-4 w-4 shrink-0" aria-hidden /> : null}
    </button>
  )
}

export function ButtonLink({
  variant = 'primary',
  arrow = false,
  className = '',
  children,
  ...props
}: LinkProps & { variant?: Variant; arrow?: boolean }) {
  return (
    <Link
      className={`inline-flex items-center justify-center gap-2 rounded-default px-4 py-2.5 text-sm font-medium transition-colors ${variantClass[variant]} ${className}`}
      {...props}
    >
      {children}
      {arrow ? <ArrowUpRight className="h-4 w-4 shrink-0" aria-hidden /> : null}
    </Link>
  )
}
