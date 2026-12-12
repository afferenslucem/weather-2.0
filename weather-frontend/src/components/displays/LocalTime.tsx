type LocalTimeProps = {
  timestamp: number
  utcOffsetSeconds: number
}

const formatTime = new Intl.DateTimeFormat('ru-RU', {
  hour: '2-digit',
  minute: '2-digit',
  hourCycle: 'h23',
  timeZone: 'UTC',
})

export function LocalTime({ timestamp, utcOffsetSeconds }: LocalTimeProps) {
  const instant = new Date(timestamp * 1000)
  const localTime = formatTime.format((timestamp + utcOffsetSeconds) * 1000)

  return <time dateTime={instant.toISOString()}>{localTime}</time>
}
