const weatherIcons = import.meta.glob<string>('../../assets/icons/weather/*.svg', {
  eager: true,
  import: 'default',
})

export function getWeatherIcon(iconCode: string) {
  return weatherIcons[`../../assets/icons/weather/${iconCode}.svg`]
}
