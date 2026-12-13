export type Country = { countryCode: string; name: string }

export const countries = [
  { countryCode: 'RU', name: 'Russia' },
  { countryCode: 'TR', name: 'Turkey' },
  { countryCode: 'EG', name: 'Egypt' },
  { countryCode: 'ES', name: 'Spain' },
  { countryCode: 'CZ', name: 'Czechia' },
] as const satisfies readonly Country[]
