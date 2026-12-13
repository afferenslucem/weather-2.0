import { Combobox } from './Combobox'
import { countries, type Country } from './countries'

export type CountryComboboxProps = {
  countryCode?: string
  onSelect: (country: Country) => void
  onClear?: () => void
  floatingPopup?: boolean
}

export function CountryCombobox({ countryCode, onSelect, onClear, floatingPopup }: CountryComboboxProps) {
  const selectedCountry = countryCode
    ? countries.find(country => country.countryCode === countryCode) ?? { countryCode, name: countryCode }
    : undefined

  return (
    <Combobox
      label="Страна"
      placeholder="Найти страну"
      value={selectedCountry}
      options={countries}
      getOptionKey={country => country.countryCode}
      getOptionLabel={country => country.name}
      onSelect={onSelect}
      onClear={onClear}
      floatingPopup={floatingPopup}
    />
  )
}
