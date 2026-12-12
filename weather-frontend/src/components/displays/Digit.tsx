import { memo, useMemo } from 'react'

type DigitProps = {
  value: number
  precision?: number
}

export const Digit = memo(function Digit({ value, precision = 1 }: DigitProps) {
  const formatNumber = useMemo(
    () => new Intl.NumberFormat('ru-RU', { maximumFractionDigits: precision }),
    [precision],
  )

  return <>{formatNumber.format(value)}</>
})
