import { useCallback, useState } from 'react'
import { newsService } from '../services/newsService'
import { useAsyncResource } from '../hooks/useAsyncResource'
import { Alert } from './ui/Alert'
import type { NewsArticle } from '../types/api'

function publishedLabel(value: string | null) {
  if (!value) return null
  const normalized = value.includes('T') ? value : value.replace(' ', 'T') + 'Z'
  const date = new Date(normalized)
  if (Number.isNaN(date.getTime())) return value
  const minutes = Math.max(0, Math.round((Date.now() - date.getTime()) / 60000))
  if (minutes < 1) return 'Just now'
  if (minutes < 60) return `${minutes}m`
  const hours = Math.round(minutes / 60)
  if (hours < 24) return `${hours}h`
  return new Intl.DateTimeFormat('en-GB', {
    timeZone: 'Asia/Dhaka',
    day: 'numeric',
    month: 'short',
  }).format(date)
}

function sourceMark(source: string | null) {
  const name = (source ?? 'News').replace(/^(the|a)\s+/i, '').trim()
  const parts = name.split(/\s+/).filter(Boolean)
  if (parts.length === 0) return 'N'
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase()
  return `${parts[0][0]}${parts[1][0]}`.toUpperCase()
}

const PLACES = [
  { id: 'all', label: 'Everywhere' },
  { id: 'bd', label: 'Bangladesh' },
  { id: 'in', label: 'India' },
  { id: 'pk', label: 'Pakistan' },
  { id: 'us', label: 'United States' },
  { id: 'gb', label: 'United Kingdom' },
  { id: 'au', label: 'Australia' },
  { id: 'ca', label: 'Canada' },
] as const

const TOPICS = [
  { id: 'all', label: 'All' },
  { id: 'politics', label: 'Politics' },
  { id: 'world', label: 'World' },
  { id: 'business', label: 'Business' },
  { id: 'technology', label: 'Technology' },
  { id: 'health', label: 'Health' },
  { id: 'science', label: 'Science' },
  { id: 'sports', label: 'Sports' },
  { id: 'entertainment', label: 'Entertainment' },
] as const

export function NewsScroll() {
  const [place, setPlace] = useState('all')
  const [topic, setTopic] = useState('all')
  const fetchNews = useCallback(() => newsService.latest(place, topic), [place, topic])
  const { data, loading, error, retry } = useAsyncResource(fetchNews, [place, topic])
  const articles = data ?? []

  return (
    <section className="bg-surface" aria-labelledby="home-news-heading">
      <div className="w-full pt-6 pb-2">
        <h2 id="home-news-heading" className="font-display text-2xl text-ink">
          What the papers are saying
        </h2>
        <p className="mt-2 text-sm leading-relaxed text-on-surface-variant">
          Recent reports in English, from around the world. Each story opens on the publisher’s site.
        </p>
        <div className="mt-4 flex flex-col gap-3">
          <label className="flex items-center gap-3 text-sm text-ink" htmlFor="news-place">
            <span className="shrink-0">Place</span>
            <select
              id="news-place"
              value={place}
              onChange={(event) => setPlace(event.target.value)}
              className="min-w-0 flex-1 rounded-default border border-outline-variant bg-surface px-3 py-2 text-sm text-ink"
            >
              {PLACES.map((option) => (
                <option key={option.id} value={option.id}>
                  {option.label}
                </option>
              ))}
            </select>
          </label>
          <div className="flex flex-wrap gap-2" role="group" aria-label="Topic">
            {TOPICS.map((option) => {
              const active = topic === option.id
              return (
                <button
                  key={option.id}
                  type="button"
                  aria-pressed={active}
                  onClick={() => setTopic(option.id)}
                  className={`rounded-default border px-3 py-1.5 text-sm transition-colors ${
                    active
                      ? 'border-ink bg-inverse-surface text-inverse-on-surface'
                      : 'border-outline-variant bg-surface text-on-surface-variant hover:border-outline hover:text-on-surface'
                  }`}
                >
                  {option.label}
                </button>
              )
            })}
          </div>
        </div>

        {error ? (
          <div className="mt-5">
            <Alert variant="error" title="The news feed did not load">
              {error}
              <button type="button" className="ml-2 font-semibold underline" onClick={retry}>
                Try again
              </button>
            </Alert>
          </div>
        ) : null}

        {loading && articles.length === 0 ? (
          <ul className="mt-4 divide-y divide-outline-variant/80" aria-busy="true" aria-label="Loading news">
            {Array.from({ length: 3 }, (_, index) => (
              <li key={index} className="py-5">
                <span className="flex items-center gap-3">
                  <span className="h-10 w-10 animate-pulse rounded-full bg-surface-container" />
                  <span className="h-3 w-32 animate-pulse bg-surface-container" />
                </span>
                <span className="mt-4 block h-5 w-11/12 animate-pulse bg-surface-container" />
                <span className="mt-3 block aspect-[16/9] w-full animate-pulse bg-surface-container" />
              </li>
            ))}
          </ul>
        ) : null}

        {!loading && !error && articles.length === 0 ? (
          <p className="py-10 text-sm text-on-surface-variant">
            Nothing in this filter.{' '}
            <button type="button" className="font-semibold text-ink underline" onClick={retry}>
              Check again
            </button>
          </p>
        ) : null}

        {loading && articles.length > 0 ? (
          <p className="mt-4 text-sm text-on-surface-variant">Updating the feed…</p>
        ) : null}

        {articles.length > 0 ? (
          <ul className="mt-2 divide-y divide-outline-variant/80" aria-busy={loading}>
            {articles.map((article) => (
              <NewsPost key={article.id} article={article} />
            ))}
          </ul>
        ) : null}
      </div>
    </section>
  )
}

function NewsPost({ article }: { article: NewsArticle }) {
  const [imageFailed, setImageFailed] = useState(false)
  const when = publishedLabel(article.publishedAt)
  const showImage = Boolean(article.imageUrl) && !imageFailed

  return (
    <li className="py-5">
      <a
        href={article.url}
        target="_blank"
        rel="noreferrer"
        className="group block rounded-md focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-ink"
      >
        <span className="flex items-center gap-3">
          <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-inverse-surface text-xs font-semibold text-inverse-on-surface">
            {sourceMark(article.source)}
          </span>
          <span className="min-w-0">
            <span className="block truncate text-sm font-semibold text-ink">{article.source ?? 'News'}</span>
            {article.place || when ? (
              <span className="block text-xs text-on-surface-variant">
                {[article.place, when].filter(Boolean).join(' · ')}
              </span>
            ) : null}
          </span>
        </span>
        <span className="mt-3 block font-display text-xl leading-snug text-ink group-hover:underline group-hover:decoration-outline-variant group-hover:underline-offset-4">
          {article.title}
        </span>
        {article.description ? (
          <span className="mt-2 line-clamp-3 block text-[15px] leading-relaxed text-on-surface-variant">
            {article.description}
          </span>
        ) : null}
        {showImage ? (
          <img
            src={article.imageUrl ?? undefined}
            alt=""
            className="mt-3 aspect-[16/9] w-full rounded-md object-cover"
            loading="lazy"
            onError={() => setImageFailed(true)}
          />
        ) : null}
      </a>
    </li>
  )
}
