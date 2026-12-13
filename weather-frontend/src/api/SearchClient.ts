import axios from 'axios'

export type City = { id: number; name: string; countryCode: string }

export type CitySearchRequest = {
  name?: string
  countryCode?: string
  page?: number
  pageSize?: number
}

export class SearchClient {
  async searchCities(request: CitySearchRequest, signal?: AbortSignal): Promise<City[]> {
    const { data } = await axios.query<City[]>('/cities/search', request, { signal })

    return data
  }
}
