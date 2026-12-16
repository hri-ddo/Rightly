import type { EvidenceItemResponse, InitEvidenceUploadRequest, InitEvidenceUploadResponse } from '../types/api'
import { apiClient } from './apiClient'

export const CHUNK_BYTES = 2 * 1024 * 1024

export const evidenceService = {
  async list(): Promise<EvidenceItemResponse[]> {
    const { data } = await apiClient.get<EvidenceItemResponse[]>('/evidence')
    return data
  },

  async initUpload(body: InitEvidenceUploadRequest): Promise<InitEvidenceUploadResponse> {
    const { data } = await apiClient.post<InitEvidenceUploadResponse>('/evidence/uploads', body)
    return data
  },

  async uploadPart(uploadId: string, partNumber: number, chunk: ArrayBuffer): Promise<void> {
    await apiClient.put(`/evidence/uploads/${uploadId}/parts/${partNumber}`, chunk, {
      headers: { 'Content-Type': 'application/octet-stream' },
    })
  },

  async complete(uploadId: string): Promise<EvidenceItemResponse> {
    const { data } = await apiClient.post<EvidenceItemResponse>(`/evidence/uploads/${uploadId}/complete`)
    return data
  },
}