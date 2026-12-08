import { useCallback, useEffect, useRef, useState, type FormEvent, type KeyboardEvent } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import { useRealtimeSocket } from '../hooks/useRealtimeSocket'
import { messagingService } from '../services/messagingService'
import { schedulingService } from '../services/schedulingService'
import type { AvailabilitySlotResponse, MeetingResponse, MessageResponse, Role, ThreadResponse } from '../types/api'
import { formatApiError } from '../utils/formatError'
import { RequireAuth } from '../components/RequireAuth'
import { Alert } from '../components/ui/Alert'
import { Button, ButtonLink } from '../components/ui/Button'
import { EmptyState, ErrorState, LoadingBlock } from '../components/ui/PageStates'

function formatWhen(value: string | null) {
  if (!value) return 'Time to be confirmed'
  return new Intl.DateTimeFormat('en-GB', {
    timeZone: 'Asia/Dhaka',
    weekday: 'short',
    day: 'numeric',
    month: 'short',
    hour: '2-digit',
    minute: '2-digit',
  }).format(new Date(value))
}

function formatMessageTime(value: string) {
  return new Intl.DateTimeFormat('en-GB', {
    timeZone: 'Asia/Dhaka',
    hour: '2-digit',
    minute: '2-digit',
  }).format(new Date(value))
}

function initials(name: string) {
  const cleaned = name.replace(/^(Adv\.|Dr\.)\s+/i, '').trim()
  const parts = cleaned.split(/\s+/).filter(Boolean)
  if (parts.length === 0) return '?'
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase()
  return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase()
}

function messagePreview(message: MessageResponse) {
  if (message.body?.trim()) return message.body
  if (message.attachment) return `Attachment: ${message.attachment.fileName}`
  return ''
}

const MAX_ATTACHMENT_BYTES = 5 * 1024 * 1024
const ATTACHMENT_TYPES = new Set(['image/jpeg', 'image/png', 'image/gif', 'image/webp', 'application/pdf'])

function roleLabel(role: Role) {
  if (role === 'LAWYER') return 'Lawyer'
  if (role === 'PSYCHIATRIST') return 'Psychiatrist'
  return 'Client'
}

function ChatScreen() {
  const { id } = useParams()
  const { user } = useAuth()
  const navigate = useNavigate()
  const transcriptRef = useRef<HTMLDivElement>(null)
  const [threads, setThreads] = useState<ThreadResponse[] | null>(null)
  const [messages, setMessages] = useState<MessageResponse[]>([])
  const [meetings, setMeetings] = useState<MeetingResponse[]>([])
  const [slots, setSlots] = useState<AvailabilitySlotResponse[]>([])
  const [threadError, setThreadError] = useState<string | null>(null)
  const [conversationError, setConversationError] = useState<string | null>(null)
  const [loadingThreads, setLoadingThreads] = useState(true)
  const [loadingMessages, setLoadingMessages] = useState(false)
  const [draft, setDraft] = useState('')
  const [sending, setSending] = useState(false)
  const [attachment, setAttachment] = useState<File | null>(null)
  const fileInputRef = useRef<HTMLInputElement>(null)
  const [bookingId, setBookingId] = useState<string | null>(null)
  const [showSchedule, setShowSchedule] = useState(false)

  const loadThreads = useCallback(async () => {
    setLoadingThreads(true)
    setThreadError(null)
    try {
      const [nextThreads, nextMeetings] = await Promise.all([
        messagingService.listThreads(),
        schedulingService.meetings(),
      ])
      setThreads(nextThreads)
      setMeetings(nextMeetings)
    } catch (err: unknown) {
      setThreadError(formatApiError(err))
    } finally {
      setLoadingThreads(false)
    }
  }, [])

  const loadConversation = useCallback(async (threadId: string) => {
    setLoadingMessages(true)
    setConversationError(null)
    try {
      const next = await messagingService.messages(threadId)
      setMessages(next)
    } catch (err: unknown) {
      setConversationError(formatApiError(err))
      setMessages([])
    } finally {
      setLoadingMessages(false)
    }
  }, [])

  useEffect(() => {
    void loadThreads()
  }, [loadThreads])

  useEffect(() => {
    setShowSchedule(false)
    if (!id) return
    void loadConversation(id)
  }, [id, loadConversation])

  const active = threads?.find((thread) => thread.id === id) ?? null

  useEffect(() => {
    if (!active?.professionalProfileId) {
      setSlots([])
      return
    }
    let cancelled = false
    schedulingService
      .forProfessional(active.professionalProfileId)
      .then((next) => {
        if (!cancelled) {
          setSlots(next.filter((slot) => Date.parse(slot.endTimeUtc) > Date.now()))
        }
      })
      .catch(() => {
        if (!cancelled) setSlots([])
      })
    return () => {
      cancelled = true
    }
  }, [active?.professionalProfileId])

  useEffect(() => {
    const el = transcriptRef.current
    if (el) el.scrollTop = el.scrollHeight
  }, [messages.length, id])

  const onSocket = useCallback(
    (payload: Record<string, unknown>) => {
      if (payload.type === 'error' && typeof payload.message === 'string') {
        setConversationError(payload.message)
        return
      }
      if (payload.type !== 'message' || !payload.message || typeof payload.message !== 'object') return
      const incoming = payload.message as MessageResponse
      if (incoming.threadId === id) {
        setMessages((current) => (current.some((item) => item.id === incoming.id) ? current : [...current, incoming]))
      }
      setThreads((current) =>
        current?.map((thread) =>
          thread.id === incoming.threadId ? { ...thread, lastMessagePreview: messagePreview(incoming) } : thread,
        ) ?? current,
      )
    },
    [id],
  )

  useRealtimeSocket('/ws/chat', Boolean(user), onSocket)

  const chooseAttachment = (file: File | null) => {
    if (!file) {
      setAttachment(null)
      return
    }
    if (!ATTACHMENT_TYPES.has(file.type)) {
      setConversationError('Attach an image or a PDF.')
      return
    }
    if (file.size > MAX_ATTACHMENT_BYTES) {
      setConversationError('Attachment must be 5 MB or smaller.')
      return
    }
    setConversationError(null)
    setAttachment(file)
  }

  const submitMessage = async () => {
    if (!id || sending || (!draft.trim() && !attachment)) return
    setSending(true)
    setConversationError(null)
    try {
      const saved = await messagingService.send(id, draft.trim(), attachment ?? undefined)
      setMessages((current) => (current.some((item) => item.id === saved.id) ? current : [...current, saved]))
      setDraft('')
      setAttachment(null)
      if (fileInputRef.current) fileInputRef.current.value = ''
      setThreads((current) =>
        current?.map((thread) =>
          thread.id === id ? { ...thread, lastMessagePreview: messagePreview(saved) } : thread,
        ) ?? current,
      )
    } catch (err: unknown) {
      setConversationError(formatApiError(err))
    } finally {
      setSending(false)
    }
  }

  const sendMessage = (event: FormEvent) => {
    event.preventDefault()
    void submitMessage()
  }

  const handleDraftKeyDown = (event: KeyboardEvent<HTMLTextAreaElement>) => {
    if (event.key === 'Enter' && !event.shiftKey) {
      event.preventDefault()
      void submitMessage()
    }
  }

  const book = async (slotId: string) => {
    setBookingId(slotId)
    setConversationError(null)
    try {
      const meeting = await schedulingService.request(slotId)
      setMeetings((current) => [meeting, ...current.filter((item) => item.id !== meeting.id)])
      setSlots((current) => current.map((slot) => (slot.id === slotId ? { ...slot, booked: true } : slot)))
      setShowSchedule(false)
    } catch (err: unknown) {
      setConversationError(formatApiError(err))
    } finally {
      setBookingId(null)
    }
  }

  const decide = async (meetingId: string, accept: boolean) => {
    setConversationError(null)
    try {
      const meeting = accept
        ? await schedulingService.accept(meetingId)
        : await schedulingService.decline(meetingId)
      setMeetings((current) => current.map((item) => (item.id === meeting.id ? meeting : item)))
      if (!accept && meeting.slotId) {
        setSlots((current) => current.map((slot) => (slot.id === meeting.slotId ? { ...slot, booked: false } : slot)))
      }
    } catch (err: unknown) {
      setConversationError(formatApiError(err))
    }
  }

  const relatedMeetings = meetings.filter((meeting) => {
    if (!active || !user) return false
    const people = [meeting.requesterId, meeting.professionalUserId]
    return people.includes(user.id) && people.includes(active.otherUserId)
  })
  const openSlots = slots.filter((slot) => !slot.booked)
  const visibleMessages = id ? messages : []
  const canSchedule = Boolean(active?.professionalProfileId && user?.id !== active.otherUserId)

  return (
    <div className="mx-auto grid min-h-[calc(100dvh-6.5rem)] w-full max-w-7xl bg-surface-container-lowest/40 lg:h-[calc(100dvh-6.5rem)] lg:grid-cols-[22rem_minmax(0,1fr)] lg:overflow-hidden lg:border-x lg:border-outline-variant/60">
      <aside
        className={`flex min-h-0 flex-col border-outline-variant/70 bg-surface-container-low/50 lg:border-r ${
          id ? 'hidden lg:flex' : 'flex'
        }`}
      >
        <div className="border-b border-outline-variant/70 px-6 py-5">
          <h1 className="font-display text-2xl text-ink">Messages</h1>
          <p className="mt-1 text-xs text-on-surface-variant">Private threads between verified people.</p>
        </div>

        <div className="flex-1 overflow-y-auto px-3 py-3">
          {loadingThreads ? (
            <div className="px-3 py-4">
              <LoadingBlock label="Loading threads" />
            </div>
          ) : null}
          {threadError ? (
            <div className="px-3 py-4">
              <ErrorState message={threadError} onRetry={() => void loadThreads()} />
            </div>
          ) : null}
          {!loadingThreads && !threadError && threads?.length === 0 ? (
            <div className="px-3 py-4">
              <EmptyState
                title="No conversations yet"
                description="Start from a directory listing."
                action={<ButtonLink to="/directory">Find a professional</ButtonLink>}
              />
            </div>
          ) : null}

          <ul className="space-y-1.5">
            {threads?.map((thread) => {
              const selected = thread.id === id
              return (
                <li key={thread.id}>
                  <Link
                    to={`/threads/${thread.id}`}
                    className={`flex items-center gap-3.5 rounded-xl px-3.5 py-3 transition-colors ${
                      selected
                        ? 'bg-surface-container-lowest shadow-xs ring-1 ring-parchment-border'
                        : 'hover:bg-surface-container-lowest/70'
                    }`}
                    aria-current={selected ? 'page' : undefined}
                  >
                    <span
                      className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-full text-xs font-semibold tracking-wide ${
                        selected
                          ? 'bg-inverse-surface text-inverse-on-surface'
                          : 'bg-surface-container-high text-ink'
                      }`}
                    >
                      {initials(thread.otherName)}
                    </span>
                    <span className="min-w-0 flex-1">
                      <span className="flex items-baseline justify-between gap-2">
                        <span className="truncate font-medium text-ink">{thread.otherName}</span>
                        <span className="shrink-0 text-[11px] text-on-surface-variant">
                          {roleLabel(thread.otherRole)}
                        </span>
                      </span>
                      <span className="mt-0.5 block truncate text-sm text-on-surface-variant">
                        {thread.lastMessagePreview ?? 'No messages yet'}
                      </span>
                    </span>
                  </Link>
                </li>
              )
            })}
          </ul>
        </div>
      </aside>

      <section className={`flex min-h-0 flex-col bg-surface/60 ${id ? 'flex' : 'hidden lg:flex'}`}>
        {!id ? (
          <div className="m-auto max-w-sm px-6 text-center">
            <p className="font-display text-2xl text-ink">Select a conversation</p>
            <p className="mt-2 text-sm text-on-surface-variant">Messages stay in the thread you open.</p>
          </div>
        ) : (
          <>
            <header className="flex items-center justify-between gap-4 border-b border-outline-variant/70 bg-surface-container-lowest/90 px-4 py-3.5 lg:px-8">
              <div className="flex min-w-0 items-center gap-3">
                <button
                  type="button"
                  className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-on-surface-variant hover:bg-surface-container-low lg:hidden"
                  onClick={() => navigate('/threads')}
                  aria-label="All messages"
                >
                  <svg className="h-5 w-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                    <path strokeLinecap="round" strokeLinejoin="round" d="M15 18l-6-6 6-6" />
                  </svg>
                </button>
                {active ? (
                  <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-inverse-surface text-xs font-semibold tracking-wide text-inverse-on-surface">
                    {initials(active.otherName)}
                  </span>
                ) : null}
                <div className="min-w-0">
                  <h2 className="truncate font-display text-xl text-ink">{active?.otherName ?? 'Conversation'}</h2>
                  {active ? (
                    <p className="text-xs text-on-surface-variant">{roleLabel(active.otherRole)}</p>
                  ) : null}
                </div>
              </div>

              {canSchedule ? (
                <Button
                  type="button"
                  variant={showSchedule ? 'secondary' : 'outline'}
                  className="shrink-0 px-3.5 py-2 text-xs"
                  onClick={() => setShowSchedule((open) => !open)}
                >
                  {showSchedule
                    ? 'Hide hours'
                    : openSlots.length > 0
                      ? `Book hour (${openSlots.length})`
                      : 'Book hour'}
                </Button>
              ) : null}
            </header>

            {conversationError ? (
              <div className="px-5 pt-4 lg:px-8">
                <Alert variant="error">{conversationError}</Alert>
              </div>
            ) : null}

            {relatedMeetings.map((meeting) => (
              <MeetingBanner
                key={meeting.id}
                meeting={meeting}
                viewerId={user?.id}
                onAccept={() => void decide(meeting.id, true)}
                onDecline={() => void decide(meeting.id, false)}
              />
            ))}

            {canSchedule && showSchedule ? (
              <div className="mx-5 mt-3 rounded-xl border border-outline-variant bg-surface-container-lowest p-4 shadow-xs lg:mx-8">
                <div className="flex items-center justify-between gap-2">
                  <h3 className="font-display text-base text-ink">Available hours, Bangladesh time</h3>
                  <button
                    type="button"
                    className="text-xs font-medium text-on-surface-variant hover:text-ink"
                    onClick={() => setShowSchedule(false)}
                  >
                    Close
                  </button>
                </div>
                {openSlots.length === 0 ? (
                  <p className="mt-2 text-sm text-on-surface-variant">No open hours are listed right now.</p>
                ) : (
                  <ul className="mt-3 max-h-52 divide-y divide-outline-variant/70 overflow-y-auto border-t border-outline-variant/70">
                    {openSlots.map((slot) => (
                      <li key={slot.id} className="flex items-center justify-between gap-3 py-2.5">
                        <span className="text-sm text-on-surface">{formatWhen(slot.startDhaka)}</span>
                        <Button
                          variant="outline"
                          className="px-3 py-1.5 text-xs"
                          disabled={bookingId === slot.id}
                          onClick={() => void book(slot.id)}
                        >
                          {bookingId === slot.id ? 'Requesting…' : 'Request hour'}
                        </Button>
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            ) : null}

            <div ref={transcriptRef} className="transcript flex-1 overflow-y-auto px-5 py-6 lg:px-10" aria-live="polite">
              {loadingMessages ? <LoadingBlock label="Loading messages" /> : null}
              {!loadingMessages && visibleMessages.length === 0 ? (
                <div className="flex h-full items-center justify-center">
                  <p className="rounded-xl border border-parchment-border bg-surface-container-lowest/80 px-5 py-3 text-sm text-on-surface-variant">
                    Send the first message. It stays in this thread.
                  </p>
                </div>
              ) : null}
              <div>
                {visibleMessages.map((message, index) => {
                  const mine = message.senderId === user?.id
                  const prevSameSender = index > 0 && visibleMessages[index - 1].senderId === message.senderId
                  return (
                    <div
                      key={message.id}
                      className={`flex ${mine ? 'justify-end' : 'justify-start'} ${
                        index === 0 ? '' : prevSameSender ? 'mt-2' : 'mt-5'
                      }`}
                    >
                      <div
                        className={`max-w-[78%] rounded-2xl px-4 py-2.5 text-sm shadow-xs sm:max-w-[65%] ${
                          mine
                            ? 'rounded-br-sm bg-inverse-surface text-inverse-on-surface'
                            : 'rounded-bl-sm border border-parchment-border bg-surface-container-lowest text-on-surface'
                        }`}
                      >
                        {message.body?.trim() ? (
                          <p className="whitespace-pre-wrap leading-relaxed">{message.body}</p>
                        ) : null}
                        {message.attachment ? <MessageFile message={message} mine={mine} /> : null}
                        <p
                          className={`mt-1 text-right text-[11px] tabular-nums ${
                            mine ? 'text-inverse-on-surface/65' : 'text-on-surface-variant/80'
                          }`}
                        >
                          <time dateTime={message.sentAt}>{formatMessageTime(message.sentAt)}</time>
                        </p>
                      </div>
                    </div>
                  )
                })}
              </div>
            </div>

            <form
              className="border-t border-outline-variant/70 bg-surface-container-lowest/90 px-4 py-3.5 lg:px-8 lg:py-4"
              onSubmit={sendMessage}
            >
              {attachment ? (
                <div className="mb-2 flex items-center justify-between gap-3 rounded-xl border border-outline-variant bg-surface px-3 py-2 text-sm text-on-surface">
                  <span className="truncate">
                    {attachment.name} · {formatFileSize(attachment.size)}
                  </span>
                  <button
                    type="button"
                    className="shrink-0 text-xs text-on-surface-variant underline"
                    onClick={() => chooseAttachment(null)}
                  >
                    Remove
                  </button>
                </div>
              ) : null}
              <div className="flex items-end gap-3">
                <input
                  ref={fileInputRef}
                  type="file"
                  accept="image/jpeg,image/png,image/gif,image/webp,application/pdf"
                  className="sr-only"
                  onChange={(event) => chooseAttachment(event.target.files?.[0] ?? null)}
                />
                <button
                  type="button"
                  className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl border border-outline-variant text-on-surface hover:border-on-surface"
                  aria-label="Attach an image or PDF"
                  onClick={() => fileInputRef.current?.click()}
                >
                  <PaperclipIcon />
                </button>
                <label className="sr-only" htmlFor="message-body">
                  Message
                </label>
                <textarea
                  id="message-body"
                  value={draft}
                  onChange={(event) => setDraft(event.target.value)}
                  onKeyDown={handleDraftKeyDown}
                  rows={1}
                  maxLength={4000}
                  placeholder="Write a message"
                  className="max-h-32 min-h-11 flex-1 resize-none rounded-2xl border border-outline-variant bg-surface px-4 py-2.5 text-sm leading-relaxed text-on-surface placeholder:text-outline focus:border-on-surface focus:outline-none focus:ring-2 focus:ring-primary-container/40"
                />
                <Button
                  type="submit"
                  disabled={sending || (!draft.trim() && !attachment)}
                  className="h-11 rounded-2xl px-5"
                >
                  {sending ? 'Sending…' : 'Send'}
                </Button>
              </div>
            </form>
          </>
        )}
      </section>
    </div>
  )
}

function formatFileSize(bytes: number) {
  if (bytes < 1024) return `${bytes} B`
  if (bytes < 1024 * 1024) return `${Math.round(bytes / 1024)} KB`
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`
}

function PaperclipIcon() {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <path
        d="M8.5 12.5l6.2-6.2a3 3 0 1 1 4.2 4.2l-7.8 7.8a4.5 4.5 0 0 1-6.4-6.4l7.1-7.1"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinecap="round"
      />
    </svg>
  )
}

function MessageFile({ message, mine }: { message: MessageResponse; mine: boolean }) {
  const attachment = message.attachment
  const [imageUrl, setImageUrl] = useState<string | null>(null)
  const image = attachment?.contentType.startsWith('image/') ?? false

  useEffect(() => {
    if (!attachment || !image) return
    let objectUrl: string | null = null
    let cancelled = false
    messagingService
      .attachmentBlob(message.threadId, message.id)
      .then((blob) => {
        if (cancelled) return
        objectUrl = URL.createObjectURL(blob)
        setImageUrl(objectUrl)
      })
      .catch(() => {
        if (!cancelled) setImageUrl(null)
      })
    return () => {
      cancelled = true
      if (objectUrl) URL.revokeObjectURL(objectUrl)
    }
  }, [attachment, image, message.id, message.threadId])

  if (!attachment) return null

  const download = async () => {
    const blob = await messagingService.attachmentBlob(message.threadId, message.id)
    const url = URL.createObjectURL(blob)
    const link = document.createElement('a')
    link.href = url
    link.download = attachment.fileName
    link.click()
    URL.revokeObjectURL(url)
  }

  return (
    <div className={message.body?.trim() ? 'mt-2' : ''}>
      {image && imageUrl ? (
        <button type="button" onClick={() => void download()} className="block overflow-hidden rounded-lg">
          <img src={imageUrl} alt={attachment.fileName} className="max-h-56 max-w-full object-contain" />
        </button>
      ) : (
        <button
          type="button"
          onClick={() => void download()}
          className={`block max-w-full truncate text-left text-sm underline ${
            mine ? 'text-inverse-on-surface' : 'text-on-surface'
          }`}
        >
          {attachment.fileName} · {formatFileSize(attachment.sizeBytes)}
        </button>
      )}
    </div>
  )
}

function MeetingBanner({
  meeting,
  viewerId,
  onAccept,
  onDecline,
}: {
  meeting: MeetingResponse
  viewerId?: string
  onAccept: () => void
  onDecline: () => void
}) {
  const professional = viewerId === meeting.professionalUserId
  if (meeting.status === 'DECLINED') return null
  return (
    <div className="mx-5 mt-3 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-parchment-border bg-primary-fixed/40 px-4 py-3 lg:mx-8">
      <div>
        <p className="text-sm font-medium text-ink">
          {meeting.status === 'ACCEPTED' ? 'Meeting confirmed' : 'Meeting request'} · {formatWhen(meeting.startDhaka)}
        </p>
        {meeting.status === 'ACCEPTED' && meeting.roomCode ? (
          <p className="mt-0.5 text-xs text-on-surface-variant">Room {meeting.roomCode}</p>
        ) : null}
      </div>
      <div className="flex flex-wrap gap-2">
        {meeting.status === 'REQUESTED' && professional ? (
          <>
            <Button className="px-3.5 py-1.5 text-xs" onClick={onAccept}>
              Accept
            </Button>
            <Button variant="outline" className="px-3.5 py-1.5 text-xs" onClick={onDecline}>
              Decline
            </Button>
          </>
        ) : null}
        {meeting.status === 'REQUESTED' && !professional ? (
          <Button variant="outline" className="px-3.5 py-1.5 text-xs" onClick={onDecline}>
            Cancel request
          </Button>
        ) : null}
        {meeting.status === 'ACCEPTED' ? (
          <ButtonLink to={`/call/${meeting.id}`} className="px-3.5 py-1.5 text-xs">
            Join call
          </ButtonLink>
        ) : null}
      </div>
    </div>
  )
}

export function ChatView() {
  return (
    <RequireAuth>
      <ChatScreen />
    </RequireAuth>
  )
}
