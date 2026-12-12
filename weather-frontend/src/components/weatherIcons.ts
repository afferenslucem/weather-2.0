export const weatherIcons = import.meta.glob<string>('../assets/icons/weather/*.svg', {
  eager: true,
  import: 'default',
})
