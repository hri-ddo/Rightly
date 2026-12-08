import type { WeatherForecast } from '../types/api'
import { apiClient } from './apiClient'

export const weatherService = {
  async dhaka(): Promise<WeatherForecast> {
    const { data } = await apiClient.get<WeatherForecast>('/weather')
    return data
  },
}
