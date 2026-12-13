import { Combobox } from './Combobox'
import { countries, type Country } from './countries'

export type CountryComboboxProps = {
  countryCode: Country['countryCode']
  onSelect: (country: Country) => void
}

export function CountryCombobox({ countryCode, onSelect }: CountryComboboxProps) {
  return (
    <Combobox
      label="Страна"
      placeholder="Найти страну"
      value={countries.find(item => item.countryCode === countryCode)}
      options={countries}
      getOptionKey={country => country.countryCode}
      getOptionLabel={country => country.name}
      onSelect={onSelect}
    />
  )
}
