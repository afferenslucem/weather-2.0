import { Digit } from './Digit'

export function Temperature({ celsius }: { celsius: number }) {
  return <><Digit value={celsius} /> °C</>
}
