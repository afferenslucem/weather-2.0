import { Digit } from './Digit'

export function Humidity({ percent }: { percent: number }) {
  return <><Digit value={percent} /> %</>
}
