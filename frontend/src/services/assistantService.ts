import type {
  AiCitation,
  AiConversationDetailResponse,
  AiConversationResponse,
  AiRecommendedProfessional,
} from '../types/api'
import { apiClient } from './apiClient'

function resolveAiBaseUrl(): string {
  if (import.meta.env.VITE_AI_URL) {
    return import.meta.env.VITE_AI_URL
  }
  if (import.meta.env.VITE_API_URL === '/api') {
    return '/ai'
  }
  return 'http://localhost:8090/ai'
}

export interface StreamHandlers {
  onMeta?: (meta: { conversationId: string; distressFlagged: boolean; distressScore: number }) => void
  onToken?: (text: string) => void
  onCitations?: (items: AiCitation[]) => void
  onProfessionals?: (items: AiRecommendedProfessional[]) => void
  onDone?: (conversationId: string) => void
}

export const assistantService = {
  async listConversations(): Promise<AiConversationResponse[]> {
    const { data } = await apiClient.get<AiConversationResponse[]>('/assistant/conversations')
    return data
  },

  async getConversation(id: string): Promise<AiConversationDetailResponse> {
    const { data } = await apiClient.get<AiConversationDetailResponse>(`/assistant/conversations/${id}`)
    return data
  },

  async streamChat(
    message: string,
    conversationId: string | null,
    handlers: StreamHandlers,
    signal?: AbortSignal,
  ): Promise<void> {
    const response = await fetch(`${resolveAiBaseUrl()}/chat/stream`, {
      method: 'POST',
      credentials: 'include',
      headers: {
        'Content-Type': 'application/json',
        Accept: 'text/event-stream',
      },
      body: JSON.stringify({
        message,
        conversation_id: conversationId,
      }),
      signal,
    })

    if (!response.ok || !response.body) {
      let detail = `Assistant request failed (${response.status})`
      try {
        const body = (await response.json()) as { message?: string }
        if (body.message) detail = body.message
      } catch {
        // ignore non-json error body
      }
      throw new Error(detail)
    }

    const reader = response.body.getReader()
    const decoder = new TextDecoder()
    let buffer = ''

    while (true) {
      const { value, done } = await reader.read()
      if (done) break
      buffer += decoder.decode(value, { stream: true })
      const blocks = buffer.split('\n\n')
      buffer = blocks.pop() ?? ''

      for (const block of blocks) {
        if (!block.trim()) continue
        let eventName = 'message'
        let dataRaw = ''
        for (const line of block.split('\n')) {
          if (line.startsWith('event:')) {
            eventName = line.slice(6).trim()
          } else if (line.startsWith('data:')) {
            dataRaw += line.slice(5).trim()
          }
        }
        if (!dataRaw) continue
        const payload = JSON.parse(dataRaw) as Record<string, unknown>
        if (eventName === 'meta') {
          handlers.onMeta?.(
            payload as { conversationId: string; distressFlagged: boolean; distressScore: number },
          )
        } else if (eventName === 'token') {
          handlers.onToken?.(String(payload.text ?? ''))
        } else if (eventName === 'citations') {
          handlers.onCitations?.((payload.items as AiCitation[]) ?? [])
        } else if (eventName === 'professionals') {
          handlers.onProfessionals?.((payload.items as AiRecommendedProfessional[]) ?? [])
        } else if (eventName === 'done') {
          handlers.onDone?.(String(payload.conversationId ?? ''))
        }
      }
    }
  },
}