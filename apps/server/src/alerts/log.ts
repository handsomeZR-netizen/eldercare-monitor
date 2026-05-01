import type { AlertEvent } from '@eldercare/shared';

const RING: AlertEvent[] = [];
const CAP = 500;

export function logAlert(ev: AlertEvent) {
  RING.push(ev);
  if (RING.length > CAP) RING.splice(0, RING.length - CAP);
}
export function resolveAlert(id: string, endTs: number) {
  for (let i = RING.length - 1; i >= 0; i--) {
    if (RING[i]!.id === id) {
      RING[i]!.endTs = endTs;
      return;
    }
  }
}
export function recentAlerts(limit = 200): AlertEvent[] {
  return RING.slice(-limit).reverse();
}
