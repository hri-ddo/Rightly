import { useCallback, useState, type FormEvent } from 'react'
import { communityService } from '../services/communityService'
import { formatApiError } from '../utils/formatError'
import { RequireAuth } from '../components/RequireAuth'
import { RequireVerified } from '../components/RequireVerified'
import { Alert } from '../components/ui/Alert'
import { Button } from '../components/ui/Button'
import { Input, Label, TextArea } from '../components/ui/Input'
import { ErrorState, LoadingBlock } from '../components/ui/PageStates'
import { useAsyncResource } from '../hooks/useAsyncResource'
import type { CommunityPostResponse } from '../types/api'

function CommunityFeed() {
  const [title, setTitle] = useState('')
  const [body, setBody] = useState('')
  const [busy, setBusy] = useState(false)
  const [notice, setNotice] = useState<string | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [expanded, setExpanded] = useState<string | null>(null)
  const [commentDraft, setCommentDraft] = useState<Record<string, string>>({})
  const [reportReason, setReportReason] = useState<Record<string, string>>({})

  const loadPosts = useCallback(() => communityService.listPosts(), [])
  const posts = useAsyncResource(loadPosts)

  const refresh = () => {
    posts.retry()
  }

  const onCreate = async (event: FormEvent) => {
    event.preventDefault()
    setBusy(true)
    setError(null)
    setNotice(null)
    try {
      await communityService.createPost({ title: title.trim(), body: body.trim() })
      setTitle('')
      setBody('')
      setNotice('Your post is live under your anonymous alias.')
      refresh()
    } catch (err) {
      setError(formatApiError(err))
    } finally {
      setBusy(false)
    }
  }

  const onComment = async (postId: string) => {
    const text = (commentDraft[postId] ?? '').trim()
    if (!text) return
    setError(null)
    try {
      await communityService.addComment(postId, { body: text })
      setCommentDraft((prev) => ({ ...prev, [postId]: '' }))
      refresh()
    } catch (err) {
      setError(formatApiError(err))
    }
  }

  const onReport = async (postId: string) => {
    const reason = (reportReason[postId] ?? 'Inappropriate content').trim()
    setError(null)
    try {
      await communityService.reportPost(postId, { reason })
      setNotice('Report received. Moderation may hide the post after multiple reports.')
      refresh()
    } catch (err) {
      setError(formatApiError(err))
    }
  }

  return (
    <div className="w-full pb-16">
      <header className="mx-auto max-w-3xl px-4 pt-10 lg:px-8">
        <h1 className="font-display text-3xl text-ink lg:text-4xl">Anonymous community</h1>
        <p className="mt-3 text-sm leading-relaxed text-on-surface-variant">
          Share safely under a persistent alias. Only your alias name appears in the feed — never your legal name or
          profile.
        </p>
      </header>

      <div className="mx-auto mt-8 max-w-3xl space-y-6 px-4 lg:px-8">
        {notice ? <Alert>{notice}</Alert> : null}
        {error ? <Alert variant="error">{error}</Alert> : null}

        <section className="rounded-default border border-outline-variant bg-surface-container-low p-5">
          <h2 className="font-display text-lg text-on-surface">New post</h2>
          <p className="mt-1 text-xs text-on-surface-variant">
            Posts with threatening language may be hidden automatically.
          </p>
          <form onSubmit={onCreate} className="mt-4 space-y-3">
            <div>
              <Label htmlFor="post-title">Title</Label>
              <Input
                id="post-title"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                required
                maxLength={255}
                placeholder="What do you need support with?"
              />
            </div>
            <div>
              <Label htmlFor="post-body">Body</Label>
              <TextArea
                id="post-body"
                value={body}
                onChange={(e) => setBody(e.target.value)}
                required
                placeholder="Share experience or ask a question"
              />
            </div>
            <Button type="submit" disabled={busy}>
              {busy ? 'Publishing…' : 'Publish anonymously'}
            </Button>
          </form>
        </section>

        {posts.loading ? <LoadingBlock label="Loading feed" /> : null}
        {posts.error ? <ErrorState message={posts.error} onRetry={refresh} /> : null}

        {!posts.loading && !posts.error ? (
          <ul className="space-y-4">
            {(posts.data ?? []).map((post) => (
              <PostCard
                key={post.id}
                post={post}
                expanded={expanded === post.id}
                onToggle={() => setExpanded((id) => (id === post.id ? null : post.id))}
                comment={commentDraft[post.id] ?? ''}
                onCommentChange={(v) => setCommentDraft((prev) => ({ ...prev, [post.id]: v }))}
                onComment={() => onComment(post.id)}
                reportReason={reportReason[post.id] ?? ''}
                onReportReasonChange={(v) => setReportReason((prev) => ({ ...prev, [post.id]: v }))}
                onReport={() => onReport(post.id)}
              />
            ))}
            {(posts.data ?? []).length === 0 ? (
              <p className="text-sm text-on-surface-variant">No posts yet. You can be the first voice in the room.</p>
            ) : null}
          </ul>
        ) : null}
      </div>
    </div>
  )
}

function PostCard({
  post,
  expanded,
  onToggle,
  comment,
  onCommentChange,
  onComment,
  reportReason,
  onReportReasonChange,
  onReport,
}: {
  post: CommunityPostResponse
  expanded: boolean
  onToggle: () => void
  comment: string
  onCommentChange: (v: string) => void
  onComment: () => void
  reportReason: string
  onReportReasonChange: (v: string) => void
  onReport: () => void
}) {
  const when = new Date(post.createdAt).toLocaleString('en-BD', { timeZone: 'Asia/Dhaka' })

  return (
    <li className="rounded-default border border-outline-variant bg-surface-container-lowest p-5 shadow-sm">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <p className="text-xs font-semibold uppercase tracking-wider text-primary">{post.aliasName}</p>
          <h3 className="mt-1 font-display text-xl text-on-surface">{post.title}</h3>
          <p className="mt-1 text-xs text-on-surface-variant">{when}</p>
        </div>
        <Button type="button" variant="outline" onClick={onToggle}>
          {expanded ? 'Hide thread' : `Comments (${post.comments.length})`}
        </Button>
      </div>
      <p className="mt-4 whitespace-pre-wrap text-sm leading-relaxed text-on-surface">{post.body}</p>

      {expanded ? (
        <div className="mt-6 border-t border-outline-variant/60 pt-5">
          <ul className="space-y-3">
            {post.comments.map((c) => (
              <li key={c.id} className="rounded-default bg-surface-container-low px-3 py-2">
                <p className="text-xs font-semibold text-on-surface-variant">{c.aliasName}</p>
                <p className="mt-1 text-sm text-on-surface">{c.body}</p>
              </li>
            ))}
            {post.comments.length === 0 ? (
              <li className="text-xs text-on-surface-variant">No comments yet.</li>
            ) : null}
          </ul>
          <div className="mt-4 space-y-2">
            <Label htmlFor={`comment-${post.id}`}>Add a comment</Label>
            <TextArea
              id={`comment-${post.id}`}
              value={comment}
              onChange={(e) => onCommentChange(e.target.value)}
              rows={2}
              placeholder="Reply with support or guidance"
            />
            <Button type="button" onClick={onComment}>
              Comment anonymously
            </Button>
          </div>
          <div className="mt-6 space-y-2 border-t border-outline-variant/40 pt-4">
            <Label htmlFor={`report-${post.id}`}>Report this post</Label>
            <Input
              id={`report-${post.id}`}
              value={reportReason}
              onChange={(e) => onReportReasonChange(e.target.value)}
              placeholder="Why should moderators review this?"
            />
            <Button type="button" variant="outline" onClick={onReport}>
              Submit report
            </Button>
          </div>
        </div>
      ) : null}
    </li>
  )
}

export function CommunityView() {
  return (
    <RequireAuth>
      <RequireVerified>
        <CommunityFeed />
      </RequireVerified>
    </RequireAuth>
  )
}