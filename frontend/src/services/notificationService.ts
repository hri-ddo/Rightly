import type { NotificationInbox } from '../types/api'
import { apiClient } from './apiClient'

export const notificationService = {
  async inbox(): Promise<NotificationInbox> {
    const { data } = await apiClient.get<NotificationInbox>('/notifications')
    return data
  },

  async markRead(id: string): Promise<void> {
    await apiClient.post(`/notifications/${id}/read`)
  },

  async markAllRead(): Promise<void> {
    await apiClient.post('/notifications/read-all')
  },
}
