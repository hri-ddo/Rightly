import type { NewsArticle } from '../types/api'
import { apiClient } from './apiClient'

export const newsService = {
  async latest(place = 'all', topic = 'all'): Promise<NewsArticle[]> {
    const { data } = await apiClient.get<NewsArticle[]>('/news', { params: { place, topic } })
    return data
  },
}
