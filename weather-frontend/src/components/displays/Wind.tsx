import { Digit } from './Digit'

export function Wind({ metersPerSecond }: { metersPerSecond: number }) {
  return <><Digit value={metersPerSecond} /> м/с</>
}
