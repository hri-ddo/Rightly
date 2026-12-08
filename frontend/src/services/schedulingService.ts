import type { AvailabilitySlotResponse, MeetingResponse } from '../types/api'
import { apiClient } from './apiClient'

export const schedulingService = {
  async replaceMine(slots: { start: string; end: string }[]): Promise<AvailabilitySlotResponse[]> {
    const { data } = await apiClient.put<AvailabilitySlotResponse[]>('/availability', { slots })
    return data
  },

  async mine(): Promise<AvailabilitySlotResponse[]> {
    const { data } = await apiClient.get<AvailabilitySlotResponse[]>('/availability/me')
    return data
  },

  async forProfessional(professionalId: string): Promise<AvailabilitySlotResponse[]> {
    const { data } = await apiClient.get<AvailabilitySlotResponse[]>(`/availability/${professionalId}`)
    return data
  },

  async meetings(): Promise<MeetingResponse[]> {
    const { data } = await apiClient.get<MeetingResponse[]>('/meetings')
    return data
  },

  async meeting(id: string): Promise<MeetingResponse> {
    const { data } = await apiClient.get<MeetingResponse>(`/meetings/${id}`)
    return data
  },

  async request(slotId: string): Promise<MeetingResponse> {
    const { data } = await apiClient.post<MeetingResponse>('/meetings', { slotId })
    return data
  },

  async accept(id: string): Promise<MeetingResponse> {
    const { data } = await apiClient.post<MeetingResponse>(`/meetings/${id}/accept`)
    return data
  },

  async decline(id: string): Promise<MeetingResponse> {
    const { data } = await apiClient.post<MeetingResponse>(`/meetings/${id}/decline`)
    return data
  },
}
