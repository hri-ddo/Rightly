import { useEffect, useId, useMemo, useRef, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Search } from 'lucide-react'

interface Destination {
  label: string
  hint: string
  to: string
  keywords: string
}

const DESTINATIONS: Destination[] = [
  { label: 'Dashboard', hint: 'Overview & upcoming', to: '/', keywords: 'home dashboard overview' },
  { label: 'Find a lawyer', hint: 'Legal directory', to: '/directory?role=LAWYER', keywords: 'lawyer advocate legal court family' },
  { label: 'Find a psychiatrist', hint: 'Mental health directory', to: '/directory?role=PSYCHIATRIST', keywords: 'psychiatrist doctor therapy mental health' },
  { label: 'All professionals', hint: 'Filter full directory', to: '/directory', keywords: 'directory browse search filter' },
  { label: 'Messages', hint: 'Threads & meetings', to: '/threads', keywords: 'chat messages threads meetings schedule call' },
  { label: 'AI assistant', hint: 'Guided legal Q&A', to: '/assistant', keywords: 'ai assistant help question law' },
  { label: 'Community', hint: 'Peer support forum', to: '/community', keywords: 'community forum posts support' },
  { label: 'Evidence vault', hint: 'Encrypted files', to: '/vault', keywords: 'vault evidence upload encrypt files' },
  { label: 'Verify identity', hint: 'NID & selfie', to: '/verify', keywords: 'verify nid identity selfie status' },
  { label: 'SOS alert', hint: 'Emergency broadcast', to: '/sos', keywords: 'sos alert help danger' },
  { label: 'Emergency page', hint: 'Offline hotlines', to: '/emergency', keywords: 'emergency 999 109 hotline crisis offline' },
]

export function SearchBox() {
  const navigate = useNavigate()
  const [query, setQuery] = useState('')
  const [open, setOpen] = useState(false)
  const [active, setActive] = useState(0)
  const rootRef = useRef<HTMLDivElement>(null)
  const listId = useId()

  const matches = useMemo(() => {
    const q = query.trim().toLowerCase()
    if (!q) return DESTINATIONS.slice(0, 6)
    return DESTINATIONS.filter(
      (item) =>
        item.label.toLowerCase().includes(q) ||
        item.hint.toLowerCase().includes(q) ||
        item.keywords.includes(q),
    )
  }, [query])

  useEffect(() => {
    if (!open) return
    const onPointer = (event: MouseEvent) => {
      if (!rootRef.current?.contains(event.target as Node)) setOpen(false)
    }
    document.addEventListener('mousedown', onPointer)
    return () => document.removeEventListener('mousedown', onPointer)
  }, [open])

  const go = (dest: Destination) => {
    setOpen(false)
    setQuery('')
    navigate(dest.to)
  }

  return (
    <div ref={rootRef} className="relative w-full max-w-sm">
      <Search
        className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-outline"
        aria-hidden
      />
      <input
        type="text"
        role="combobox"
        aria-expanded={open}
        aria-controls={listId}
        aria-autocomplete="list"
        placeholder="Jump to a page or support…"
        value={query}
        onFocus={() => setOpen(true)}
        onChange={(e) => {
          setQuery(e.target.value)
          setActive(0)
          setOpen(true)
        }}
        onKeyDown={(e) => {
          if (e.key === 'ArrowDown') {
            e.preventDefault()
            setOpen(true)
            setActive((i) => Math.min(matches.length - 1, i + 1))
          } else if (e.key === 'ArrowUp') {
            e.preventDefault()
            setActive((i) => Math.max(0, i - 1))
          } else if (e.key === 'Enter' && matches[active]) {
            e.preventDefault()
            go(matches[active])
          } else if (e.key === 'Escape') {
            setOpen(false)
          }
        }}
        className="h-9 w-full rounded-default bg-panel-soft pr-3 pl-9 text-sm text-ink placeholder:text-outline transition-colors focus:bg-surface-container-lowest focus:ring-1 focus:ring-hairline focus:outline-none"
      />
      {open ? (
        <ul
          id={listId}
          role="listbox"
          className="absolute left-0 right-0 z-50 mt-1.5 max-h-72 overflow-y-auto rounded-default border border-hairline bg-surface-container-lowest py-1 shadow-[var(--shadow-popover)]"
        >
          {matches.length === 0 ? (
            <li className="px-3 py-2.5 text-sm text-on-surface-variant">No matching pages.</li>
          ) : (
            matches.map((item, idx) => (
              <li key={item.to} role="option" aria-selected={idx === active}>
                <button
                  type="button"
                  onMouseEnter={() => setActive(idx)}
                  onClick={() => go(item)}
                  className={`flex w-full items-center justify-between gap-3 px-3 py-2 text-left text-sm transition-colors ${
                    idx === active ? 'bg-panel-soft text-ink' : 'text-ink hover:bg-panel-soft'
                  }`}
                >
                  <span className="font-medium">{item.label}</span>
                  <span className="text-xs text-outline">{item.hint}</span>
                </button>
              </li>
            ))
          )}
        </ul>
      ) : null}
    </div>
  )
}
