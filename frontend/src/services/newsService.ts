import type { NewsArticle } from '../types/api'
import { apiClient } from './apiClient'

export const newsService = {
  async latest(topic = 'all'): Promise<NewsArticle[]> {
    const { data } = await apiClient.get<NewsArticle[]>('/news', { params: { place: 'bd', topic } })
    return data
  },
}
