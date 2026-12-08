import type { MessageResponse, ThreadResponse } from '../types/api'
import { apiClient } from './apiClient'

export const messagingService = {
  async listThreads(): Promise<ThreadResponse[]> {
    const { data } = await apiClient.get<ThreadResponse[]>('/threads')
    return data
  },

  async open(participantId: string): Promise<ThreadResponse> {
    const { data } = await apiClient.post<ThreadResponse>('/threads', { participantId })
    return data
  },

  async messages(threadId: string): Promise<MessageResponse[]> {
    const { data } = await apiClient.get<MessageResponse[]>(`/threads/${threadId}/messages`)
    return data
  },

  async send(threadId: string, body: string, file?: File): Promise<MessageResponse> {
    if (file) {
      const form = new FormData()
      if (body.trim()) form.append('body', body.trim())
      form.append('file', file)
      const { data } = await apiClient.post<MessageResponse>(`/threads/${threadId}/messages`, form)
      return data
    }
    const { data } = await apiClient.post<MessageResponse>(`/threads/${threadId}/messages`, { body })
    return data
  },

  async attachmentBlob(threadId: string, messageId: string): Promise<Blob> {
    const { data } = await apiClient.get<Blob>(`/threads/${threadId}/messages/${messageId}/attachment`, {
      responseType: 'blob',
    })
    return data
  },
}

export function realtimeUrl(path: string) {
  const api = import.meta.env.VITE_API_URL ?? 'http://localhost:8081/api'
  const origin = new URL(api, window.location.origin).origin
  return `${origin.replace(/^http/, 'ws')}${path}`
}
