/**
 * Detector 编排：每 tick 调用 linger + wander，把告警与解除事件返给 ws 广播。
 */
import type { AlertEvent, Position } from '@eldercare/shared';
import { processLingerTick } from './linger';
import { processWanderTick } from './wander';
import { fetchTrail } from '../history/ring';

export interface DetectorOutput {
  fired: AlertEvent[];
  resolved: { id: string; endTs: number }[];
}

const ACTIVE: Map<string, AlertEvent> = new Map();

export function processTick(positions: Position[], simNowMs: number): DetectorOutput {
  const linger = processLingerTick(positions, simNowMs);
  const wander = processWanderTick(positions, simNowMs);

  // 为徘徊事件填充 trail
  for (const need of wander.needTrailFor) {
    const ev = wander.fired.find((e) => e.id === need.alertId);
    if (ev) ev.trail = fetchTrail(need.residentId, need.sinceTs, simNowMs);
  }

  const fired = [...linger.fired, ...wander.fired];
  const resolved = [...linger.resolved];

  for (const ev of fired) ACTIVE.set(ev.id, ev);
  for (const r of resolved) {
    const ev = ACTIVE.get(r.id);
    if (ev) {
      ev.endTs = r.endTs;
      ACTIVE.delete(r.id);
    }
  }

  return { fired, resolved };
}

export function activeAlerts(): AlertEvent[] {
  return [...ACTIVE.values()];
}
