import type { CalendarOverview } from '../types/api'
import { apiClient } from './apiClient'

export const calendarService = {
  async overview(): Promise<CalendarOverview> {
    const { data } = await apiClient.get<CalendarOverview>('/calendar')
    return data
  },

  async start(): Promise<string> {
    const { data } = await apiClient.get<{ url: string }>('/calendar/google/start')
    return data.url
  },

  async disconnect(): Promise<void> {
    await apiClient.delete('/calendar/google')
  },
}
