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

  async send(threadId: string, body: string): Promise<MessageResponse> {
    const { data } = await apiClient.post<MessageResponse>(`/threads/${threadId}/messages`, { body })
    return data
  },
}

export function realtimeUrl(path: string) {
  const api = import.meta.env.VITE_API_URL ?? 'http://localhost:8081/api'
  const origin = new URL(api, window.location.origin).origin
  return `${origin.replace(/^http/, 'ws')}${path}`
}
