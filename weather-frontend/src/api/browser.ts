import axios from 'axios'
import { SearchClient } from './SearchClient'
import { SuggestionClient } from './SuggestionClient'
import { WeatherClient } from './WeatherClient'

export const browserHttp = axios.create()
export const browserSearch = new SearchClient(browserHttp)
export const browserSuggestions = new SuggestionClient(browserHttp)
export const browserWeather = new WeatherClient(browserHttp)
