import { caOverlay, genericOverlay, nyOverlay, waOverlay } from './generic'

export function getOverlay(key: string) {
  if (key === 'ca') return caOverlay
  if (key === 'ny') return nyOverlay
  if (key === 'wa') return waOverlay
  return genericOverlay
}
