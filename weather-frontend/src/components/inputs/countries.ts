export const countries = [
  { countryCode: 'RU', name: 'Russia' },
  { countryCode: 'TR', name: 'Turkey' },
  { countryCode: 'EG', name: 'Egypt' },
  { countryCode: 'ES', name: 'Spain' },
  { countryCode: 'CZ', name: 'Czechia' },
] as const

export type Country = (typeof countries)[number]
