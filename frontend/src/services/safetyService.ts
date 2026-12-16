import type { CreateTrustedContactRequest, SosAlertRequest, TrustedContactResponse } from '../types/api'
import { apiClient } from './apiClient'

export const safetyService = {
  async listContacts(): Promise<TrustedContactResponse[]> {
    const { data } = await apiClient.get<TrustedContactResponse[]>('/safety/contacts')
    return data
  },

  async addContact(body: CreateTrustedContactRequest): Promise<TrustedContactResponse> {
    const { data } = await apiClient.post<TrustedContactResponse>('/safety/contacts', body)
    return data
  },

  async removeContact(contactId: string): Promise<void> {
    await apiClient.delete(`/safety/contacts/${contactId}`)
  },

  async sendSos(body: SosAlertRequest): Promise<void> {
    await apiClient.post('/safety/sos', body)
  },
}