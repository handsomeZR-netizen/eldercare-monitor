/**
 * 徘徊检测：在 WANDER_WINDOW_SEC 滑动窗口内，进入同一走廊段次数 >= WANDER_CROSSINGS。
 *
 * 这里的"进入"= 从非该 segment 切到该 segment。
 */
import type { AlertEvent, Position } from '@eldercare/shared';
import { severityFromRatio } from '@eldercare/shared';
import { THRESHOLDS } from './thresholds';
import { FLOOR } from '../data/floor';
import { RESIDENTS } from '../data/residents';

const zoneById = new Map(FLOOR.zones.map((z) => [z.id, z] as const));
const residentById = new Map(RESIDENTS.map((r) => [r.id, r] as const));

interface ResidentTrack {
  lastZoneId?: string;
  /** 各 segment 的进入时间戳数组（最新在末尾） */
  enterTs: Map<string, number[]>;
}

const tracks = new Map<string, ResidentTrack>();
const cooldowns = new Map<string, number>(); // residentId|zoneId

function cooldownKey(rid: string, zoneId: string) {
  return `${rid}|wander|${zoneId}`;
}

export interface WanderResult {
  fired: AlertEvent[];
  /** 用于事件 trail 填充：调用方提供 history 取最近 N 秒位置 */
  needTrailFor: Array<{ residentId: string; sinceTs: number; alertId: string }>;
}

export function processWanderTick(
  positions: Position[],
  simNowMs: number,
): WanderResult {
  const fired: AlertEvent[] = [];
  const needTrailFor: WanderResult['needTrailFor'] = [];
  const windowMs = THRESHOLDS.wanderWindowSec * 1000;

  for (const p of positions) {
    const z = zoneById.get(p.zoneId);
    if (!z) continue;

    let track = tracks.get(p.residentId);
    if (!track) {
      track = { enterTs: new Map() };
      tracks.set(p.residentId, track);
    }

    const isSegment = z.type === 'corridor' && z.segment;
    if (isSegment && track.lastZoneId !== p.zoneId) {
      // 进入该 segment
      const arr = track.enterTs.get(p.zoneId) ?? [];
      arr.push(p.ts);
      // 清理窗口外的
      while (arr.length && arr[0]! < p.ts - windowMs) arr.shift();
      track.enterTs.set(p.zoneId, arr);

      if (arr.length >= THRESHOLDS.wanderCrossings) {
        const ck = cooldownKey(p.residentId, p.zoneId);
        const ckTs = cooldowns.get(ck) ?? 0;
        if (simNowMs >= ckTs) {
          const ratio = arr.length / THRESHOLDS.wanderCrossings;
          const severity = severityFromRatio(ratio);
          const id = `W-${p.residentId}-${p.zoneId}-${p.ts}`;
          const resident = residentById.get(p.residentId);
          const minutes = Math.round(THRESHOLDS.wanderWindowSec / 60);
          const ev: AlertEvent = {
            id,
            residentId: p.residentId,
            kind: 'wander',
            zoneId: p.zoneId,
            severity,
            startTs: arr[0]!,
            message: `${resident?.name ?? p.residentId} 在 ${z.name} ${minutes} 分钟内反复经过 ${arr.length} 次`,
            trail: [],
          };
          fired.push(ev);
          needTrailFor.push({ residentId: p.residentId, sinceTs: arr[0]!, alertId: id });
          cooldowns.set(ck, simNowMs + THRESHOLDS.cooldownSec * 1000);
          // 重置该 segment 的计数，避免连续触发
          track.enterTs.set(p.zoneId, []);
        }
      }
    }

    track.lastZoneId = p.zoneId;
  }

  return { fired, needTrailFor };
}
