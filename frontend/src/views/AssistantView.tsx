import { useCallback, useState, type FormEvent } from 'react'
import { useNavigate } from 'react-router-dom'
import { assistantService } from '../services/assistantService'
import { messagingService } from '../services/messagingService'
import { useAuth } from '../context/AuthContext'
import { formatApiError } from '../utils/formatError'
import { RequireAuth } from '../components/RequireAuth'
import { Alert } from '../components/ui/Alert'
import { Button } from '../components/ui/Button'
import { Label, TextArea } from '../components/ui/Input'
import { LoadingBlock } from '../components/ui/PageStates'
import { useAsyncResource } from '../hooks/useAsyncResource'
import type { AiCitation, AiRecommendedProfessional } from '../types/api'

interface ChatBubble {
  id: string
  sender: 'USER' | 'ASSISTANT'
  content: string
  citations?: AiCitation[]
}

function AssistantWorkspace() {
  const { user } = useAuth()
  const navigate = useNavigate()
  const [activeId, setActiveId] = useState<string | null>(null)
  const [bubbles, setBubbles] = useState<ChatBubble[]>([])
  const [citations, setCitations] = useState<AiCitation[]>([])
  const [professionals, setProfessionals] = useState<AiRecommendedProfessional[]>([])
  const [distressFlagged, setDistressFlagged] = useState(false)
  const [input, setInput] = useState('')
  const [streaming, setStreaming] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [openingThreadFor, setOpeningThreadFor] = useState<string | null>(null)

  const loadHistory = useCallback(() => assistantService.listConversations(), [])
  const history = useAsyncResource(loadHistory)

  const openConversation = async (id: string) => {
    setError(null)
    try {
      const detail = await assistantService.getConversation(id)
      setActiveId(detail.id)
      setDistressFlagged(detail.distressFlagged)
      const loaded: ChatBubble[] = detail.messages
        .filter((m) => m.senderType !== 'SYSTEM')
        .map((m) => {
          let parsed: AiCitation[] = []
          if (m.citationsJson) {
            try {
              parsed = JSON.parse(m.citationsJson) as AiCitation[]
            } catch {
              parsed = []
            }
          }
          return {
            id: m.id,
            sender: m.senderType === 'USER' ? 'USER' : 'ASSISTANT',
            content: m.content,
            citations: parsed,
          }
        })
      setBubbles(loaded)
      const lastCited = [...loaded].reverse().find((b) => b.citations && b.citations.length > 0)
      setCitations(lastCited?.citations ?? [])
      setProfessionals(
        detail.recommendedProfessionals.map((p) => ({
          id: p.id,
          user_id: p.userId,
          display_name: p.displayName,
          role: p.role,
          district: p.district,
          specialty: p.specialty,
          fee_bdt: p.feeBdt,
          languages: p.languages,
        })),
      )
    } catch (err) {
      setError(formatApiError(err))
    }
  }

  const startNew = () => {
    setActiveId(null)
    setBubbles([])
    setCitations([])
    setProfessionals([])
    setDistressFlagged(false)
    setError(null)
  }

  const onSubmit = async (event: FormEvent) => {
    event.preventDefault()
    const text = input.trim()
    if (!text || streaming) return

    setError(null)
    setStreaming(true)
    setInput('')
    const userBubbleId = `u-${Date.now()}`
    const assistantBubbleId = `a-${Date.now()}`
    setBubbles((prev) => [
      ...prev,
      { id: userBubbleId, sender: 'USER', content: text },
      { id: assistantBubbleId, sender: 'ASSISTANT', content: '' },
    ])

    try {
      await assistantService.streamChat(text, activeId, {
        onMeta(meta) {
          setActiveId(meta.conversationId)
          if (meta.distressFlagged) setDistressFlagged(true)
        },
        onToken(chunk) {
          setBubbles((prev) =>
            prev.map((b) => (b.id === assistantBubbleId ? { ...b, content: b.content + chunk } : b)),
          )
        },
        onCitations(items) {
          setCitations(items)
        },
        onProfessionals(items) {
          setProfessionals(items)
        },
        onDone() {
          history.retry()
        },
      })
    } catch (err) {
      setError(formatApiError(err))
    } finally {
      setStreaming(false)
    }
  }

  const startThread = async (proUserId: string) => {
    if (!user?.verified) {
      navigate('/verify')
      return
    }
    setOpeningThreadFor(proUserId)
    setError(null)
    try {
      const thread = await messagingService.open(proUserId)
      navigate(`/threads/${thread.id}`)
    } catch (err) {
      setError(formatApiError(err))
    } finally {
      setOpeningThreadFor(null)
    }
  }

  return (
    <div className="mx-auto max-w-6xl px-4 py-10 lg:px-10">
      <header className="flex flex-wrap items-end justify-between gap-4 border-b border-outline-variant pb-6">
        <div>
          <h1 className="font-display text-3xl text-ink lg:text-4xl">AI legal assistant</h1>
          <p className="mt-2 max-w-2xl text-sm text-on-surface-variant">
            Describe what happened in your own words. Rightly checks Bangladesh legal excerpts, watches for urgent
            distress, and suggests verified advocates or clinicians when needed.
          </p>
        </div>
        <Button type="button" variant="outline" onClick={startNew}>
          New conversation
        </Button>
      </header>

      {error ? (
        <div className="mt-6">
          <Alert variant="error">{error}</Alert>
        </div>
      ) : null}

      {distressFlagged ? (
        <div className="mt-6">
          <Alert variant="error" title="Immediate support is available">
            You do not have to carry this alone. Call <a href="tel:999" className="font-semibold underline">999</a> for
            emergency help or <a href="tel:109" className="font-semibold underline">109</a> for the Women &amp;
            Children Helpline, or message a psychiatrist below.
          </Alert>
        </div>
      ) : null}

      <div className="mt-8 grid gap-8 lg:grid-cols-[240px_1fr]">
        <aside className="space-y-3">
          <h2 className="text-xs font-semibold uppercase tracking-wider text-on-surface-variant">
            Past conversations
          </h2>
          {history.loading ? <LoadingBlock label="Loading history" /> : null}
          <ul className="space-y-2">
            {(history.data ?? []).map((conv) => (
              <li key={conv.id}>
                <button
                  type="button"
                  onClick={() => void openConversation(conv.id)}
                  className={`w-full rounded-default border px-3 py-2 text-left text-sm transition-colors ${
                    activeId === conv.id
                      ? 'border-primary bg-surface-container-low font-semibold text-ink'
                      : 'border-outline-variant bg-surface-container-lowest text-on-surface-variant hover:border-on-surface'
                  }`}
                >
                  <span className="block truncate">{conv.preview ?? 'Untitled session'}</span>
                  <span className="mt-1 block text-xs text-outline">
                    {new Date(conv.createdAt).toLocaleDateString('en-BD', { timeZone: 'Asia/Dhaka' })}
                    {conv.distressFlagged ? ' · Urgent' : ''}
                  </span>
                </button>
              </li>
            ))}
            {!history.loading && (history.data ?? []).length === 0 ? (
              <li className="text-xs text-on-surface-variant">No saved conversations yet.</li>
            ) : null}
          </ul>
        </aside>

        <div className="space-y-6">
          <section className="space-y-4 rounded-default border border-outline-variant bg-surface-container-lowest p-5">
            {bubbles.length === 0 ? (
              <p className="text-sm text-on-surface-variant">
                Share what happened, where it took place (district or city), and whether anyone is in immediate danger.
              </p>
            ) : (
              <ul className="space-y-4">
                {bubbles.map((b) => (
                  <li
                    key={b.id}
                    className={`rounded-default px-4 py-3 text-sm leading-relaxed ${
                      b.sender === 'USER'
                        ? 'ml-auto max-w-xl bg-surface-container-high text-ink'
                        : 'mr-auto max-w-2xl bg-surface-container-low text-on-surface'
                    }`}
                  >
                    <p className="mb-1 text-xs font-semibold uppercase tracking-wider text-on-surface-variant">
                      {b.sender === 'USER' ? 'You' : 'Rightly Assistant'}
                    </p>
                    <p className="whitespace-pre-wrap">{b.content || (streaming ? 'Thinking…' : '')}</p>
                  </li>
                ))}
              </ul>
            )}

            <form onSubmit={onSubmit} className="space-y-3 border-t border-outline-variant/60 pt-4">
              <Label htmlFor="assistant-message">Your message</Label>
              <TextArea
                id="assistant-message"
                value={input}
                onChange={(e) => setInput(e.target.value)}
                rows={3}
                placeholder="Describe your situation..."
                disabled={streaming}
                required
              />
              <Button type="submit" disabled={streaming}>
                {streaming ? 'Streaming reply…' : 'Ask assistant'}
              </Button>
            </form>
          </section>

          {citations.length > 0 ? (
            <section className="rounded-default border border-outline-variant bg-surface-container-low p-5">
              <h2 className="font-display text-lg text-ink">Cited Bangladesh laws</h2>
              <ul className="mt-3 space-y-3">
                {citations.map((c, idx) => (
                  <li
                    key={`${c.act_name}-${c.section_number}-${idx}`}
                    className="rounded-default border border-outline-variant/70 bg-surface-container-lowest p-3"
                  >
                    <p className="text-sm font-semibold text-ink">
                      {c.act_name} — {c.section_number}
                    </p>
                    <p className="mt-1 text-sm text-on-surface-variant">{c.excerpt}</p>
                    {c.source_url ? (
                      <a
                        href={c.source_url}
                        target="_blank"
                        rel="noreferrer"
                        className="mt-2 inline-block text-xs font-semibold text-primary underline-offset-2 hover:underline"
                      >
                        Read official statute source
                      </a>
                    ) : null}
                  </li>
                ))}
              </ul>
            </section>
          ) : null}

          {professionals.length > 0 ? (
            <section className="rounded-default border border-outline-variant bg-surface-container-low p-5">
              <h2 className="font-display text-lg text-ink">Recommended professionals</h2>
              <ul className="mt-3 grid gap-3 sm:grid-cols-2">
                {professionals.map((pro) => (
                  <li
                    key={pro.id}
                    className="flex flex-col justify-between rounded-default border border-outline-variant/70 bg-surface-container-lowest p-4"
                  >
                    <div>
                      <p className="text-xs font-semibold uppercase tracking-wider text-primary">{pro.role}</p>
                      <h3 className="mt-1 font-display text-lg text-ink">{pro.display_name}</h3>
                      <p className="mt-1 text-xs text-on-surface-variant">
                        {pro.district} · {pro.specialty} · ৳{pro.fee_bdt}
                      </p>
                    </div>
                    <Button
                      type="button"
                      variant="outline"
                      className="mt-4"
                      disabled={openingThreadFor === pro.user_id}
                      onClick={() => void startThread(pro.user_id)}
                    >
                      {openingThreadFor === pro.user_id
                        ? 'Opening…'
                        : user?.verified
                          ? 'Open private thread'
                          : 'Verify to message'}
                    </Button>
                  </li>
                ))}
              </ul>
            </section>
          ) : null}
        </div>
      </div>
    </div>
  )
}

export function AssistantView() {
  return (
    <RequireAuth>
      <AssistantWorkspace />
    </RequireAuth>
  )
}