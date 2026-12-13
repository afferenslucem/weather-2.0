import axios from 'axios'
import type { City } from './SearchClient'

export type SuggestionInput = { cityId: number; order: number }
export type Suggestion = SuggestionInput & { id: number; city: City }

export class SuggestionClient {
  async list(signal: AbortSignal): Promise<Suggestion[]> {
    const { data } = await axios.get<Suggestion[]>('/suggestions', { signal })
    return data
  }

  async create(suggestion: SuggestionInput, signal: AbortSignal): Promise<void> {
    await axios.post('/suggestions', suggestion, { signal })
  }

  async update(id: number, suggestion: SuggestionInput, signal: AbortSignal): Promise<void> {
    await axios.put(`/suggestions/${id}`, suggestion, { signal })
  }

  async swap(
    fromIndex: number,
    toIndex: number,
    expectedIds: [number, number],
    signal: AbortSignal,
  ): Promise<void> {
    await axios.post('/suggestions/swap', { fromIndex, toIndex, expectedIds }, { signal })
  }

  async delete(id: number, signal: AbortSignal): Promise<void> {
    await axios.delete(`/suggestions/${id}`, { signal })
  }
}
