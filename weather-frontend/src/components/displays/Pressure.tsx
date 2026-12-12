import { Digit } from './Digit'

type PressureProps = {
  pascals: number
}

const millimetersOfMercuryPerPascal = 0.00750062

export function Pressure({ pascals }: PressureProps) {
  return (
    <><Digit value={pascals * millimetersOfMercuryPerPascal} precision={0} /> мм рт. ст.</>
  )
}
