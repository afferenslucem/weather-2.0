import type { AxiosInstance } from 'axios'

export type City = { id: number; name: string; countryCode: string }

export type CitySearchRequest = {
  name?: string
  countryCode?: string
  page?: number
  pageSize?: number
}

export class SearchClient {
  private readonly http: AxiosInstance

  constructor(http: AxiosInstance) {
    this.http = http
  }

  async searchCities(request: CitySearchRequest, signal?: AbortSignal): Promise<City[]> {
    const { data } = await this.http.query<City[]>('/cities/search', request, { signal })

    return data
  }
}
