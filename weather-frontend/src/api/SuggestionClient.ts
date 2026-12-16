import type { AxiosInstance } from 'axios'
import type { City } from './SearchClient'

export type SuggestionInput = { cityId: number; order: number }
export type Suggestion = SuggestionInput & { id: number; city: City }

export class SuggestionClient {
  private readonly http: AxiosInstance

  constructor(http: AxiosInstance) {
    this.http = http
  }

  async list(signal: AbortSignal): Promise<Suggestion[]> {
    const { data } = await this.http.get<Suggestion[]>('/suggestions', { signal })
    return data
  }

  async create(suggestion: SuggestionInput, signal: AbortSignal): Promise<void> {
    await this.http.post('/suggestions', suggestion, { signal })
  }

  async update(id: number, suggestion: SuggestionInput, signal: AbortSignal): Promise<void> {
    await this.http.put(`/suggestions/${id}`, suggestion, { signal })
  }

  async swap(
    fromIndex: number,
    toIndex: number,
    expectedIds: [number, number],
    signal: AbortSignal,
  ): Promise<void> {
    await this.http.post('/suggestions/swap', { fromIndex, toIndex, expectedIds }, { signal })
  }

  async delete(id: number, signal: AbortSignal): Promise<void> {
    await this.http.delete(`/suggestions/${id}`, { signal })
  }
}
