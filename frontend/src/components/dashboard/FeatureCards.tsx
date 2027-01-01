import { Link } from 'react-router-dom'

const CARDS = [
  {
    num: '01',
    title: 'Talk to a lawyer',
    to: '/directory?role=LAWYER',
    bg: 'bg-canvas border border-hairline/70',
    text: 'text-ink',
    numColor: 'text-ink/55',
    art: <ScalesIllustration />,
  },
  {
    num: '02',
    title: 'Find a psychiatrist',
    to: '/directory?role=PSYCHIATRIST',
    bg: 'bg-accent-yellow',
    text: 'text-ink',
    numColor: 'text-ink/65',
    art: <CareIllustration />,
  },
  {
    num: '03',
    title: 'Emergency & safety',
    to: '/emergency',
    bg: 'bg-accent-violet',
    text: 'text-white',
    numColor: 'text-white/70',
    art: <ShieldIllustration />,
  },
]

export function FeatureCards() {
  return (
    <div className="flex gap-3 overflow-x-auto pb-1 sm:grid sm:grid-cols-3 sm:overflow-visible sm:pb-0">
      {CARDS.map((card) => (
        <Link
          key={card.num}
          to={card.to}
          className={`group relative flex min-h-[12.5rem] w-44 shrink-0 flex-col justify-between overflow-hidden rounded-default p-4 transition-transform duration-150 hover:-translate-y-0.5 sm:min-h-[13.5rem] sm:w-auto ${card.bg} ${card.text}`}
        >
          <div>
            <span className={`text-xs font-medium tabular-nums ${card.numColor}`}>{card.num}</span>
            <h3 className="mt-2 font-display text-lg font-medium leading-tight tracking-tight">
              {card.title}
            </h3>
          </div>
          <div className="pointer-events-none -mr-4 -mb-4 flex justify-end transition-transform duration-200 group-hover:scale-105">
            {card.art}
          </div>
        </Link>
      ))}
    </div>
  )
}

function ScalesIllustration() {
  return (
    <svg viewBox="0 0 110 96" className="h-24 w-28" fill="none" aria-hidden>
      <path d="M55 16v64M38 80h34" stroke="#1b1b18" strokeWidth="1.5" strokeLinecap="round" />
      <path d="M24 28h62" stroke="#1b1b18" strokeWidth="1.5" strokeLinecap="round" />
      <path d="M28 28 16 54h24L28 28Z" fill="#7b5fc7" fillOpacity="0.88" stroke="#1b1b18" strokeWidth="1.4" strokeLinejoin="round" />
      <path d="M82 28 70 54h24L82 28Z" fill="#f6b72e" stroke="#1b1b18" strokeWidth="1.4" strokeLinejoin="round" />
      <circle cx="55" cy="14" r="4" fill="#f6b72e" stroke="#1b1b18" strokeWidth="1.4" />
    </svg>
  )
}

function CareIllustration() {
  return (
    <svg viewBox="0 0 110 96" className="h-24 w-28" fill="none" aria-hidden>
      <circle cx="62" cy="58" r="36" stroke="#1b1b18" strokeWidth="1.4" />
      <ellipse cx="62" cy="58" rx="18" ry="36" stroke="#1b1b18" strokeWidth="1.2" />
      <path d="M28 46h68M30 70h64" stroke="#1b1b18" strokeWidth="1.2" />
      <path d="M62 22v72" stroke="#1b1b18" strokeWidth="1.2" />
    </svg>
  )
}

function ShieldIllustration() {
  return (
    <svg viewBox="0 0 110 96" className="h-24 w-28" fill="none" aria-hidden>
      <path
        d="M58 14 26 26v24c0 20 14 34 32 40 18-6 32-20 32-40V26L58 14Z"
        fill="#f6b72e"
        stroke="#1b1b18"
        strokeWidth="1.5"
        strokeLinejoin="round"
      />
      <path
        d="M46 52l8 8 16-18"
        stroke="#1b1b18"
        strokeWidth="2.2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  )
}
