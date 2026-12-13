import axios from 'axios'

export type City = { id: number; name: string; countryCode: string }

export class SearchClient {
  async searchCities(countryCode: string, text: string, signal?: AbortSignal): Promise<City[]> {
    const name = text.trim()
    const { data } = await axios.request<City[]>({
      method: 'QUERY',
      url: '/cities/search',
      data: name ? { countryCode, name } : { countryCode },
      signal,
    })

    return data
  }
}
