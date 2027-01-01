import { useEffect, useId, useRef, useState } from 'react'
import { LifeBuoy, LogOut, Phone, X } from 'lucide-react'
import { triggerQuickExit } from '../utils/quickExit'

const RADIUS = 104
// Match Tailwind's rem-based sizing (h-12 circle, mb-3/mr-3 gap) so the gap is
// identical on every side regardless of the root font size.
const CIRCLE_RADIUS_REM = 1.5
const LABEL_GAP_REM = 0.75

type DockItem = {
  key: string
  /** Visible pill text (kept short so labels sit symmetrically along the arc). */
  label: string
  /** Full accessible name for the satellite. */
  ariaLabel: string
  kind: 'link' | 'action'
  href?: string
  external?: boolean
  angle: number
  radius?: number
  circleClass: string
  /** How the label attaches to its circle, keeping a uniform 12px gap. */
  anchor: 'top' | 'left' | 'corner'
  content: React.ReactNode
}

const ITEMS: DockItem[] = [
  {
    key: '999',
    label: 'Emergency',
    ariaLabel: 'Emergency · 999',
    kind: 'link',
    href: 'tel:999',
    angle: 120,
    circleClass: 'bg-error text-white hover:bg-error/90',
    anchor: 'corner',
    content: <span className="text-[13px] font-semibold tabular-nums">999</span>,
  },
  {
    key: '109',
    label: 'Women & Children',
    ariaLabel: 'Women & Children · 109',
    kind: 'link',
    href: 'tel:109',
    angle: 150,
    radius: 116,
    circleClass: 'bg-accent-yellow text-ink hover:bg-accent-yellow-hover',
    anchor: 'corner',
    content: <span className="text-[13px] font-semibold tabular-nums">109</span>,
  },
  {
    key: 'kpr',
    label: 'Kaan Pete Roi',
    ariaLabel: 'Kaan Pete Roi',
    kind: 'link',
    href: 'https://www.shantibari.org/kaan-pete-roi',
    external: true,
    angle: 180,
    circleClass: 'bg-accent-violet text-white hover:bg-accent-violet-deep',
    anchor: 'left',
    content: <Phone className="h-4 w-4" aria-hidden />,
  },
  {
    key: 'exit',
    label: 'Quick exit',
    ariaLabel: 'Quick exit',
    kind: 'action',
    angle: 90,
    circleClass:
      'border border-error/25 bg-surface-container-lowest text-error hover:border-error hover:bg-error hover:text-on-error',
    anchor: 'top',
    content: <LogOut className="h-4 w-4" aria-hidden />,
  },
]

const anchorClass: Record<DockItem['anchor'], string> = {
  top: 'bottom-full left-1/2 mb-3 -translate-x-1/2',
  left: 'right-full top-1/2 mr-3 -translate-y-1/2',
  corner: '',
}

/**
 * Floating safety dock: a round button pinned to the bottom-right margin.
 * Clicking fans the helplines out in a circular arc, with each label attached
 * along the same radial direction at an identical 12px gap.
 */
export function CrisisBar() {
  const [open, setOpen] = useState(false)
  const rootRef = useRef<HTMLDivElement>(null)
  const buttonRef = useRef<HTMLButtonElement>(null)
  const panelId = useId()

  useEffect(() => {
    if (!open) return
    const onPointer = (event: MouseEvent) => {
      if (!rootRef.current?.contains(event.target as Node)) setOpen(false)
    }
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setOpen(false)
        buttonRef.current?.focus()
      }
    }
    document.addEventListener('mousedown', onPointer)
    document.addEventListener('keydown', onKey)
    return () => {
      document.removeEventListener('mousedown', onPointer)
      document.removeEventListener('keydown', onKey)
    }
  }, [open])

  return (
    <div
      ref={rootRef}
      className="fixed right-6 bottom-6 z-50 h-14 w-14 motion-reduce:transition-none"
    >
      <div
        id={panelId}
        role="group"
        aria-label="Emergency helplines"
        aria-hidden={!open}
        className={open ? '' : 'pointer-events-none'}
      >
        {ITEMS.map((item, index) => {
          const rad = (item.angle * Math.PI) / 180
          const dirX = Math.cos(rad)
          const dirY = -Math.sin(rad)
          const radius = item.radius ?? RADIUS
          const dx = Math.round(dirX * radius)
          const dy = Math.round(dirY * radius)

          // For diagonal items, pin the label's nearest corner exactly 12px from
          // the circle edge along the radial ray (actual label width is irrelevant).
          const cornerStyle =
            item.anchor === 'corner'
              ? {
                  right: `${CIRCLE_RADIUS_REM - dirX * (CIRCLE_RADIUS_REM + LABEL_GAP_REM)}rem`,
                  bottom: `${CIRCLE_RADIUS_REM - dirY * (CIRCLE_RADIUS_REM + LABEL_GAP_REM)}rem`,
                }
              : undefined

          const circle = (
            <span
              className={`flex h-12 w-12 items-center justify-center rounded-full shadow-[0_6px_16px_-6px_rgba(27,27,24,0.35)] transition-colors ${item.circleClass}`}
            >
              {item.content}
            </span>
          )

          return (
            <div
              key={item.key}
              className="absolute top-1/2 left-1/2 transition-[transform,opacity] duration-200 ease-out motion-reduce:transition-none"
              style={{
                transform: open
                  ? `translate(-50%, -50%) translate(${dx}px, ${dy}px) scale(1)`
                  : 'translate(-50%, -50%) scale(0.35)',
                opacity: open ? 1 : 0,
                transitionDelay: open ? `${index * 35}ms` : '0ms',
              }}
            >
              {item.kind === 'link' ? (
                <a
                  href={item.href}
                  {...(item.external ? { target: '_blank', rel: 'noreferrer noopener' } : {})}
                  aria-label={item.ariaLabel}
                  tabIndex={open ? 0 : -1}
                  onClick={() => setOpen(false)}
                  className="block rounded-full focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink"
                >
                  {circle}
                </a>
              ) : (
                <button
                  type="button"
                  aria-label={item.ariaLabel}
                  tabIndex={open ? 0 : -1}
                  onClick={() => {
                    setOpen(false)
                    triggerQuickExit()
                  }}
                  className="block rounded-full focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink"
                >
                  {circle}
                </button>
              )}

              <span
                aria-hidden
                className={`pointer-events-none absolute rounded-full border border-hairline bg-surface-container-lowest px-2.5 py-0.5 text-[11px] font-medium whitespace-nowrap text-ink shadow-[var(--shadow-card)] transition-opacity duration-150 ${
                  anchorClass[item.anchor]
                } ${open ? 'opacity-100' : 'opacity-0'}`}
                style={cornerStyle}
              >
                {item.label}
              </span>
            </div>
          )
        })}
      </div>

      <button
        ref={buttonRef}
        type="button"
        aria-label={open ? 'Close emergency helplines' : 'Open emergency helplines'}
        aria-expanded={open}
        aria-controls={panelId}
        onClick={() => setOpen((value) => !value)}
        className="relative flex h-14 w-14 items-center justify-center rounded-full bg-ink text-canvas shadow-[0_10px_24px_-8px_rgba(27,27,24,0.5)] transition-colors hover:bg-accent-violet-deep focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink"
      >
        <LifeBuoy
          className={`h-6 w-6 transition-transform duration-200 motion-reduce:transition-none ${
            open ? 'scale-0 rotate-90' : 'scale-100 rotate-0'
          }`}
          strokeWidth={1.8}
          aria-hidden
        />
        <X
          className={`absolute h-5 w-5 transition-transform duration-200 motion-reduce:transition-none ${
            open ? 'scale-100 rotate-0' : 'scale-0 -rotate-90'
          }`}
          strokeWidth={2}
          aria-hidden
        />
        {!open ? (
          <span
            className="absolute top-0.5 right-0.5 h-2.5 w-2.5 rounded-full bg-error ring-2 ring-canvas"
            aria-hidden
          />
        ) : null}
      </button>
    </div>
  )
}
